import { StyleSheet, View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import { colours, radius, space } from "@/theme";

// Form-level message: an error, or a confirmation ("Sent again").
export const Banner = ({ tone, message }: { tone: "error" | "success"; message: string }) => (
  <View
    accessibilityRole="alert"
    accessibilityLiveRegion="polite"
    style={[styles.banner, tone === "error" ? styles.error : styles.success]}
  >
    <AppText variant="small" style={{ color: tone === "error" ? colours.dangerStrong : colours.ink }}>
      {message}
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  banner: {
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: space.md,
    paddingVertical: space.md,
    backgroundColor: colours.group,
  },
  error: { borderColor: colours.danger },
  success: { borderColor: colours.success },
});
