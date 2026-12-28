import { db } from "../firestore";
import { Request, Response } from "express";
import admin from "firebase-admin";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3Client, bucketName } from "../s3Client";
import { User, NewUser, UserRSVP } from "@shared/types/user";
import { Resend } from 'resend';

//Create a Resend instance that we will use in all email sending functions
const resend = new Resend(process.env.EMAIL_PASS);

const AVATAR_SIGNED_URL_EXPIRES_IN = 60 * 60;

async function signAvatarObjectKey(key: string): Promise<string> {
  if (!bucketName) {
    throw new Error("S3 bucket not configured");
  }

  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: key,
  });

  return getSignedUrl(s3Client, command, { expiresIn: AVATAR_SIGNED_URL_EXPIRES_IN });
}

// GET /users/avatars
export async function getAllAvatars(req: Request, res: Response) {
  try {
    const snap = await db.doc("config/shared").get();
    const keys: string[] = snap.data()?.avatars ?? [];

    const avatars = await Promise.all(
      keys.map(async (key) => ({
        key,
        url: await signAvatarObjectKey(key),
      }))
    );

    return res.json(avatars);
  } catch (error) {
    console.error("Error fetching avatars:", error);
    return res.status(500).json({ error: "Failed to fetch avatars" });
  }
}

// GET /users/avatars/signed-url?key=avatars/...
export async function getAvatarSignedUrl(req: Request, res: Response) {
  try {
    const key = req.query.key as string | undefined;

    if (!key) {
      return res.status(400).json({ error: "Missing required query parameter: key" });
    }

    const signedUrl = await signAvatarObjectKey(key);

    return res.json({ url: signedUrl, expiresIn: AVATAR_SIGNED_URL_EXPIRES_IN });
  } catch (error) {
    console.error("Error generating signed URL:", error);
    const message =
      error instanceof Error ? error.message : "Failed to generate signed URL";
    return res.status(500).json({ error: message });
  }
}

// GET /users - get all users
export async function getAllUsers(req: Request, res: Response) {
  try {
    const usersCollection = await db.collection("users").get();
    const users = usersCollection.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    return res.status(200).json(users);
  } catch (error) {
    console.error("Error fetching all users:", error);
    return res.status(500).json({ error: "Failed to fetch users" });
  }
}

// GET /users/:id/events - get all events for a user
export async function getUserEvents(req: Request, res: Response) {
  try {
    const userDoc = await db
      .collection("users")
      .doc(req.params.id as string)
      .get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: "User not found" });
    }

    const userData = userDoc.data() as {
      events?: { eventID: string; status: string }[];
    };

    const eventsList = userData.events ?? [];

    const events = await Promise.all(
      eventsList.map(async ({ eventID, status }) => {
        const eventDoc = await db.collection("events").doc(eventID).get();
        if (!eventDoc.exists) return null;

        return {
          id: eventDoc.id,
          ...eventDoc.data(),
          status,
        };
      })
    );

    return res.status(200).json(events.filter(Boolean));
  } catch (error) {
    console.error("Error fetching user events:", error);
    return res.status(500).json({ error: "Failed to fetch user events" });
  }
}

// GET /users/:id
export async function getUser(req: Request, res: Response) {
  try {
    const doc = await db.collection("users").doc(req.params.id as string).get();

    if (!doc.exists) return res.status(404).json({ error: "User not found" });

    res.json({ id: doc.id, ...doc.data() });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
};

// POST /users/signup
export async function signupUser(req: Request, res: Response) {
  try {
    const { email, password, firstName, lastName, notificationsEnabled, phoneNumber } = req.body;

    if (!email || !password || !firstName || !lastName || !phoneNumber) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const configSnap = await db.doc("config/shared").get();

    if (!configSnap.exists) {
      return res.status(500).json({ error: "Config not found" });
    }

    const admins: string[] = configSnap.data()?.admins ?? [];

    const isAdmin = admins.includes(normalizedEmail);

    //Part 1: Validate the user using firebase Auth + Send email verification link
    const userRecord = await admin.auth().createUser({
      email: normalizedEmail,
      password,
    });

    await admin.auth().setCustomUserClaims(userRecord.uid, { admin: isAdmin });

    // Generate verification link
    const verificationLink = await admin.auth().generateEmailVerificationLink(email);

    // Send verification email
    await resend.emails.send({
      from: process.env.EMAIL_USER!,
      to: email,
      subject: 'Verify Your Email - We Explore Earth',
      html: `
        <h2>Welcome to We Explore Earth, ${firstName}!</h2>
        <p>Please click the link below to verify your email address:</p>
        <a href="${verificationLink}" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Verify Email</a>
        <p>If the button doesn't work, copy and paste this link:</p>
        <p>${verificationLink}</p>
      `
    });

    //Part 2: Create user document
    const userData: NewUser = {
      email,
      firstName,
      lastName,
      phoneNumber,
      isAdmin: isAdmin,
      events: [],
      avatar: null,
      hasOnboarded: false,
      notificationsEnabled: notificationsEnabled
    };

    //Part 3: POST user document to Firestore collection
    await db.collection("users").doc(userRecord.uid).set(userData);

    res.status(201).json({
      message: "User created successfully",
      uid: userRecord.uid,
      admin: isAdmin,
    });

  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
};

// PATCH /users/:id/
export async function updateUser(req: Request, res:Response) {
  try {
    const { id } = req.params;
    const { email, firstName, lastName, isAdmin, hasOnboarded, phoneNumber, notificationsEnabled } = req.body;

    if (!id) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const userDocument = await db.collection("users").doc(id as string).get();

    if (!userDocument.exists) {
      return res.status(404).json({ error: "User not found" });
    }

    const userData = userDocument.data() as NewUser;
    
    if (hasOnboarded !== undefined) userData.hasOnboarded = hasOnboarded;
    if (phoneNumber !== undefined) userData.phoneNumber = phoneNumber;
    if (firstName !== undefined) userData.firstName = firstName;
    if (lastName !== undefined) userData.lastName = lastName;
    if (notificationsEnabled !== undefined) userData.notificationsEnabled = notificationsEnabled;
  
    await db.collection("users").doc(id as string).set(userData);

    res.json({ id: id, ...userData });

  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
}

// PATCH /users/:id/avatar ;set the user's chosen avatar key
export async function updateUserAvatar(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { avatarKey } = req.body;

    if (!avatarKey) {
      return res.status(400).json({ error: "avatarKey is required" });
    }

    const userRef = db.collection("users").doc(id as string);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: "User not found" });
    }

    await userRef.update({ avatar: avatarKey });

    return res.json({ id, avatar: avatarKey });
  } catch (error: any) {
    console.error("Error updating user avatar:", error);
    return res.status(500).json({ error: "Failed to update user avatar" });
  }
}

// POST /users/login
export async function loginUser(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Try to sign in using Firebase REST API with better error handling
    const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${process.env.FIREBASE_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email,
        password: password,
        returnSecureToken: true
      })
    });

    const data = await response.json();

    if (!response.ok) {
      // Log the specific error for debugging
      console.log('Firebase Auth Error:', data);

      if (data.error?.message?.includes('EMAIL_NOT_FOUND')) {
        return res.status(401).json({ error: "No account found with this email" });
      } else if (data.error?.message?.includes('INVALID_PASSWORD')) {
        return res.status(401).json({ error: "Incorrect password" });
      } else if (data.error?.message?.includes('USER_DISABLED')) {
        return res.status(401).json({ error: "Account has been disabled" });
      } else {
        return res.status(401).json({ error: "Invalid email or password" });
      }
    }

    // Get user details from Firebase Auth
    const user = await admin.auth().getUserByEmail(email);

    // Check if user is authenticated
    if (!user.emailVerified) {
      return res.status(400).json({
        error: "Please verify your email before logging in"
      });
    }

    // Get user from database
    const userDoc = await db.collection("users").doc(user.uid).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ id: userDoc.id, ...userDoc.data() });

  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
};

// POST /users/delete-account
// Permanently deletes the caller's account. Requires the account's email and
// password so that only the owner can delete it.
export async function deleteAccount(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Verify the password with Firebase Auth; the uid comes from Firebase, not the client.
    const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${process.env.FIREBASE_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: String(email).trim().toLowerCase(),
        password,
        returnSecureToken: true,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.localId) {
      return res.status(401).json({ error: "Incorrect password" });
    }

    const uid: string = data.localId;
    const userRef = db.collection("users").doc(uid);
    const userDoc = await userRef.get();

    // Remove the user from the attendee list of every event they RSVP'd to.
    if (userDoc.exists) {
      const userEvents: UserRSVP[] = userDoc.data()?.events ?? [];

      await Promise.all(
        userEvents.map(async ({ eventID }) => {
          const eventRef = db.collection("events").doc(eventID);
          const eventDoc = await eventRef.get();
          if (!eventDoc.exists) return;

          const attendees = (eventDoc.data()?.attendees ?? []).filter(
            (a: { userID: string }) => a.userID !== uid
          );
          await eventRef.update({ attendees });
        })
      );

      await userRef.delete();
    }

    // Delete the Firebase Auth account last, so a failure above can be retried.
    await admin.auth().deleteUser(uid);

    return res.status(200).json({ message: "Account deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting account:", error);
    return res.status(500).json({ error: "Failed to delete account" });
  }
}

// POST /users/reset for resetting the user password by email
export async function resetPassword(req: Request, res: Response) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const verificationLink = await admin.auth().generatePasswordResetLink(email);

    await resend.emails.send({
      from: process.env.EMAIL_USER!,
      to: email,
      subject: 'Reset Your Password - We Explore Earth',
      html: `
        <h2>Reset Your Password - We Explore Earth</h2>
        <p>Please click the link below to reset your password:</p>
        <a href="${verificationLink}" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a>
        <p>If the button doesn't work, copy and paste this link:</p>
        <p>${verificationLink}</p>
      `
    });

    res.json({ message: "Password reset email sent" });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
}

// POST /users/:id/rsvp
export async function addOrUpdateUserRSVP(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { eventID, status } = req.body;

    if (!eventID || !status) {
      return res.status(400).json({ error: "eventID and status are required" });
    }

    if (status !== 'YES' && status !== 'MAYBE') {
      return res.status(400).json({ error: "status must be 'YES' or 'MAYBE'" });
    }

    const userRef = db.collection("users").doc(id as any);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: "User not found" });
    }

    const userData = userDoc.data()!;
    const userEvents: UserRSVP[] = userData.events.filter((e: UserRSVP) => e.eventID !== eventID);
    userEvents.push({ eventID, status });

    await userRef.update({ events: userEvents });

    return res.status(200).json({ message: "User RSVP updated successfully" });
  } catch (error: any) {
    console.error("Error updating user RSVP:", error);
    return res.status(500).json({ error: "Failed to update user RSVP" });
  }
}

// DELETE /users/:id/rsvp
export async function removeUserRSVP(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { eventID } = req.body;

    if (!eventID) {
      return res.status(400).json({ error: "eventID is required" });
    }

    const userRef = db.collection("users").doc(id as any);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: "User not found" });
    }

    const userData = userDoc.data()!;
    const userEvents: UserRSVP[] = userData.events.filter(
      (e: UserRSVP) => e.eventID !== eventID
    );

    await userRef.update({ events: userEvents });

    return res.status(200).json({ message: "User RSVP removed successfully" });
  } catch (error: any) {
    console.error("Error removing user RSVP:", error);
    return res.status(500).json({ error: "Failed to remove user RSVP" });
  }
}

// GET /users/:id/rsvps
export async function getUserRSVPs(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const userDoc = await db.collection("users").doc(id as any).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: "User not found" });
    }

    const userData = userDoc.data()!;
    const userEvents: UserRSVP[] = userData.events;

    if (userEvents.length === 0) {
      return res.json([]);
    }

    const eventIds = userEvents.map((e) => e.eventID);
    const eventsSnapshot = await db.collection("events")
      .where(admin.firestore.FieldPath.documentId(), 'in', eventIds)
      .get();

    const rsvps = eventsSnapshot.docs.map((doc) => {
      const userRSVP = userEvents.find((e) => e.eventID === doc.id);
      return {
        event: { id: doc.id, ...doc.data() },
        status: userRSVP?.status || null,
      };
    });

    res.json(rsvps);
  } catch (e: any) {
    console.error("Error fetching user RSVPs:", e);
    res.status(500).json({ error: e.message });
  }
}