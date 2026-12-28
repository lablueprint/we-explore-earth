import { StyleSheet } from "react-native";
import { typography } from "@shared/typography/typography";

export const styles = StyleSheet.create({
  deleteLink: {
    alignItems: "center",
    paddingVertical: 12,
    // Leaves room for the floating tab bar.
    marginBottom: 85,
  },
  deleteLinkText: {
    ...typography.h4,
    color: "#C8102E",
    textDecorationLine: "underline",
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  title: {
    ...typography.h2,
  },
  description: {
    ...typography.body,
    color: "#444",
  },
  input: {
    ...typography.body,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 4,
  },
  button: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    backgroundColor: "#F2F2F2",
  },
  confirmButton: {
    backgroundColor: "#C8102E",
  },
  cancelText: {
    ...typography.body,
  },
  confirmText: {
    ...typography.body,
    color: "#fff",
    fontWeight: 600,
  },
});
