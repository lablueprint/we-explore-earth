import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";

import { styles } from "./deleteAccountButton.styles";
import { useAppDispatch, useAppSelector } from "@/app/redux/hooks";
import {
  clearAvatarUrl,
  clearUserState,
} from "@/app/redux/slices/userSlice";

export function DeleteAccountButton() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.user);

  const [modalVisible, setModalVisible] = useState(false);
  const [password, setPassword] = useState("");
  const [deleting, setDeleting] = useState(false);

  const closeModal = () => {
    if (deleting) return;
    setModalVisible(false);
    setPassword("");
  };

  const handleDelete = async () => {
    if (!user?.email) {
      Alert.alert("Error", "User not found");
      return;
    }
    if (!password) {
      Alert.alert("Please enter your password to confirm");
      return;
    }

    setDeleting(true);
    try {
      const res = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/users/delete-account`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: user.email, password }),
        }
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to delete account");
      }

      setModalVisible(false);
      setPassword("");
      dispatch(clearUserState());
      dispatch(clearAvatarUrl());
      router.replace("/(auth)/login");
      Alert.alert("Account deleted", "Your account and data have been permanently deleted.");
    } catch (error) {
      Alert.alert(
        "Could not delete account",
        error instanceof Error ? error.message : "Something went wrong. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <TouchableOpacity
        style={styles.deleteLink}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.7}
        accessibilityRole="button"
      >
        <Text style={styles.deleteLinkText}>Delete account</Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          style={styles.backdrop}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.card}>
            <Text style={styles.title}>Delete account?</Text>
            <Text style={styles.description}>
              This permanently deletes your account, profile, and RSVPs. This
              can't be undone.
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Enter your password to confirm"
              placeholderTextColor="#8A8A8A"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              editable={!deleting}
            />

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={closeModal}
                disabled={deleting}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.confirmButton]}
                onPress={handleDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.confirmText}>Delete</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}
