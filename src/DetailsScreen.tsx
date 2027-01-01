import { Platform, Pressable, Text, View } from "react-native";
import { ACCENT, PUBLICATION, VERSION_NAME } from "./content";
import { describeSource, runtimeVersion, updateId } from "./source";
import { styles } from "./styles";

export function DetailsScreen({ onBack }: { onBack: () => void }) {
  const rows = [
    ["Version", VERSION_NAME, "detail-version"],
    ["Publication", PUBLICATION, "detail-publication"],
    ["Téléphone", Platform.OS === "ios" ? "iPhone" : "Android", "detail-platform"],
    ["Source", describeSource(), "detail-source"],
    ["Mise à jour", updateId, "detail-update"],
    ["Version native", runtimeVersion, "detail-runtime"],
  ] as const;
  return (
    <View style={styles.screen} testID="details">
      <Text style={styles.title}>Détails</Text>
      {rows.map(([label, value, testID]) => (
        <View key={testID} style={styles.row}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.value} testID={testID}>
            {value}
          </Text>
        </View>
      ))}
      <Pressable
        accessibilityRole="button"
        onPress={onBack}
        style={[styles.button, { backgroundColor: ACCENT }]}
        testID="back"
      >
        <Text style={styles.buttonText}>Retour</Text>
      </Pressable>
    </View>
  );
}
