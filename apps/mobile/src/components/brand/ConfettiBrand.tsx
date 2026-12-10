import { StyleSheet, View } from "react-native";
import { colours, typography } from "@/theme";
import { AppText } from "@/components/ui/AppText";

// The Confetti wordmark: ink square + serif name, as the web header.
// "large" is the Calendar home title.
export const ConfettiBrand = ({ size = "default" }: { size?: "default" | "large" }) => {
  const large = size === "large";
  const mark = large ? 22 : 16;
  return (
    <View style={styles.row} accessibilityRole="header" accessibilityLabel="Confetti">
      <View
        style={{
          width: mark,
          height: mark,
          borderRadius: mark * 0.31,
          backgroundColor: colours.ink,
        }}
      />
      <AppText style={large ? styles.large : typography.brand}>Confetti</AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  large: { ...typography.display, fontSize: 40, lineHeight: 46 },
});
