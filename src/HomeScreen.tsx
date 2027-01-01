import { Image, Pressable, Text, View } from "react-native";
import { ACCENT, PUBLICATION, VERSION_NAME, WELCOME } from "./content";
import { styles } from "./styles";

export function HomeScreen({ onOpenDetails }: { onOpenDetails: () => void }) {
  return (
    <View style={styles.screen} testID="home">
      <Image source={require("../assets/icon.png")} style={styles.logo} />
      <Text style={styles.title}>App d'essai</Text>
      <Text style={[styles.version, { color: ACCENT }]} testID="version">
        Version {VERSION_NAME}
      </Text>
      <Text style={styles.publication} testID="publication">
        Publication {PUBLICATION}
      </Text>
      <Text style={styles.text} testID="welcome">
        {WELCOME}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onOpenDetails}
        style={[styles.button, { backgroundColor: ACCENT }]}
        testID="open-details"
      >
        <Text style={styles.buttonText}>Voir les détails</Text>
      </Pressable>
    </View>
  );
}
