//STANDARD LIBRARY
import type { ReactNode } from "react";
import { Alert, Linking, Pressable, ScrollView, Text, View } from "react-native";

//THIRD-PARTY LIBRARIES
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

//LOCAL FILES
import { styles } from "./styles";

const SUPPORT_EMAIL = "willv@weexploreearth.com";
const WEBSITE_URL = "https://weexploreearth.org";

async function openLink(url: string, fallbackMessage: string) {
  try {
    await Linking.openURL(url);
  } catch {
    // e.g. no Mail app configured (always the case in the iOS simulator)
    Alert.alert("Couldn't open link", fallbackMessage);
  }
}

function Bullet({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <View style={styles.bulletRow}>
      <Text style={styles.bulletDot}>{"•"}</Text>
      <Text style={styles.bulletText}>
        {label ? <Text style={styles.bold}>{label} </Text> : null}
        {children}
      </Text>
    </View>
  );
}

export default function PrivacyPolicyScreen() {
  //RENDER
  return (
    <SafeAreaView style={[styles.root, styles.sheet]}>
      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Privacy Policy for We Explore Earth</Text>

        <Text style={styles.meta}>
          <Text style={styles.bold}>Effective Date:</Text> August 2, 2026
        </Text>
        <Text style={styles.meta}>
          <Text style={styles.bold}>Developed by:</Text> LA Blueprint for We Explore Earth
        </Text>

        <Text style={styles.body}>
          At <Text style={styles.bold}>We Explore Earth</Text> ("we," "us," or "our"), we respect your privacy and are committed to protecting the personal information you share with us through our mobile application (the "App"). This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our App.
        </Text>
        <Text style={styles.body}>
          Please read this Privacy Policy carefully. If you do not agree with the terms of this Privacy Policy, please do not access or use the App.
        </Text>

        <Text style={styles.heading}>1. Information We Collect</Text>
        <Text style={styles.body}>
          We collect information that identifies, relates to, or describes you ("Personal Data") when you interact with the App:
        </Text>
        <Bullet label="Account & Profile Data:">
          When you register for an account, we may collect your name, email address, phone number, and account login credentials.
        </Bullet>
        <Bullet label="Event Registration Data:">
          Information regarding the hikes, cleanups, workshops, or community events you sign up for or host.
        </Bullet>

        <Text style={styles.heading}>2. How We Use Your Information</Text>
        <Text style={styles.body}>We use the information we collect to:</Text>
        <Bullet>Facilitate account creation, authentication, and user profile management.</Bullet>
        <Bullet>Manage event RSVPs, registrations, and send event updates or schedule changes.</Bullet>
        <Bullet>Send transactional emails (e.g., account confirmation, event reminders, password resets) through our backend system.</Bullet>
        <Bullet>Send event-related text message notifications if you have opted in to notifications.</Bullet>
        <Bullet>Improve App functionality, user experience, and community features.</Bullet>
        <Bullet>Ensure safety and compliance during We Explore Earth events.</Bullet>

        <Text style={styles.heading}>3. Sharing & Third-Party Services</Text>
        <Text style={styles.body}>
          We do <Text style={styles.bold}>not</Text> sell, rent, or trade your personal information to third parties. We may share limited data with trusted third-party service providers solely to operate our App backend:
        </Text>
        <Bullet label="Google Firebase (Authentication & Firestore):">
          Used to create and secure your account login and to store your profile, event RSVPs, and notification preferences.
        </Bullet>
        <Bullet label="Railway:">
          Hosts our App's backend server, which processes App requests.
        </Bullet>
        <Bullet label="Amazon Web Services (S3):">
          Stores images used in the App, such as profile avatars and event photos.
        </Bullet>
        <Bullet label="Resend:">
          Receives your email address and name to deliver account verification, password reset, and event-related emails.
        </Bullet>
        <Bullet label="Twilio:">
          Receives your phone number to send event-related text message notifications if you have opted in to notifications.
        </Bullet>
        <Text style={styles.body}>
          All third-party partners are obligated to keep your data confidential and secure.
        </Text>

        <Text style={styles.heading}>4. Data Retention & Account Deletion</Text>
        <Text style={styles.body}>
          We retain your personal information only for as long as necessary to fulfill the purposes outlined in this policy.
        </Text>
        <Text style={styles.body}>
          <Text style={styles.bold}>Account Deletion:</Text> You can delete your account at any time from the Profile screen in the App by selecting "Delete account." This permanently deletes your account, profile information, and event RSVPs. You may also request deletion by contacting us (see Section 7).
        </Text>

        <Text style={styles.heading}>5. Security of Your Information</Text>
        <Text style={styles.body}>
          We implement standard administrative, technical, and physical security measures to protect your personal data. However, please note that no security system or transmission over the internet or mobile network is 100% secure.
        </Text>

        <Text style={styles.heading}>6. Children's Privacy</Text>
        <Text style={styles.body}>
          Our App is not intended for children under 13 years of age without parental consent. We do not knowingly collect personal information from children under 13.
        </Text>

        <Text style={styles.heading}>7. Contact Us</Text>
        <Text style={styles.body}>
          If you have questions, concerns, or requests regarding this Privacy Policy or your data, please contact us:
        </Text>
        <Bullet label="Organization:">We Explore Earth</Bullet>
        <Bullet label="Development Partner:">LA Blueprint</Bullet>
        <Bullet label="Support Email:">
          <Text style={styles.link} onPress={() => openLink(`mailto:${SUPPORT_EMAIL}`, `Email us at ${SUPPORT_EMAIL}`)}>
            {SUPPORT_EMAIL}
          </Text>
        </Bullet>
        <Bullet label="Website:">
          <Text style={styles.link} onPress={() => openLink(WEBSITE_URL, `Visit ${WEBSITE_URL}`)}>
            {WEBSITE_URL}
          </Text>
        </Bullet>
      </ScrollView>
    </SafeAreaView>
  );
}
