import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { router } from "expo-router";

import { typography } from "@shared/typography/typography";

export function PrivacyPolicyLink() {
  return (
    <TouchableOpacity
      style={styles.link}
      onPress={() => router.push("/privacy-policy" as any)}
      activeOpacity={0.7}
      accessibilityRole="link"
    >
      <Text style={styles.linkText}>Privacy Policy</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  link: {
    alignItems: "center",
    paddingTop: 16,
    paddingBottom: 4,
  },
  linkText: {
    ...typography.h4,
    color: "#285F00",
    textDecorationLine: "underline",
  },
});
