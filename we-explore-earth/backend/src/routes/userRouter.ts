import express from "express";
import {
  getAllUsers,
  getAllAvatars,
  getAvatarSignedUrl,
  getUser,
  getUserEvents,
  getUserRSVPs,
  addOrUpdateUserRSVP,
  removeUserRSVP,
  updateUser,
  updateUserAvatar,
  signupUser,
  loginUser,
  resetPassword,
  deleteAccount,
} from "../controllers/userController";

const router = express.Router();

// GET /users
router.get("/", getAllUsers);

// Avatar catalog (must be before /:id)
router.get("/avatars/signed-url", getAvatarSignedUrl);
router.get("/avatars", getAllAvatars);

// GET /users/:id/events
router.get("/:id/events", getUserEvents);

// GET /users/:id/rsvps - must be before /:id to avoid conflict
router.get("/:id/rsvps", getUserRSVPs);

// POST /users/:id/rsvp
router.post("/:id/rsvp", addOrUpdateUserRSVP);

// DELETE /users/:id/rsvp
router.delete("/:id/rsvp", removeUserRSVP);

// PATCH /users/:id/avatar
router.patch("/:id/avatar", updateUserAvatar);

// GET /users/:id
router.get("/:id", getUser);

// PATCH /users/:id
router.patch("/:id", updateUser);

// POST /users/signup
router.post("/signup", signupUser);

// POST /users/login
router.post("/login", loginUser);

// POST /users/reset for resetting the user password by email
router.post("/reset", resetPassword);

// POST /users/delete-account - permanently delete the caller's account (requires password)
router.post("/delete-account", deleteAccount);

export default router;