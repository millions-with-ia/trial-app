import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screen: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    flex: 1,
    gap: 16,
    justifyContent: "center",
    padding: 24,
  },
  logo: { borderRadius: 16, height: 72, width: 72 },
  title: { color: "#111827", fontSize: 28, fontWeight: "600" },
  version: { fontSize: 40, fontWeight: "700" },
  publication: { color: "#111827", fontSize: 22 },
  text: { color: "#374151", fontSize: 18, textAlign: "center" },
  button: { borderRadius: 12, marginTop: 16, paddingHorizontal: 24, paddingVertical: 14 },
  buttonText: { color: "#ffffff", fontSize: 18, fontWeight: "600" },
  row: { alignSelf: "stretch" },
  label: { color: "#6b7280", fontSize: 14 },
  value: { color: "#111827", fontSize: 17 },
});
