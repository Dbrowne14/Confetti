import { Pressable, StyleSheet, View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import { MIN_TOUCH, space } from "@/theme";

// "Don't have an account? Sign up": a prompt and a tappable link.
export const TextLink = ({
  prompt,
  label,
  onPress,
}: {
  prompt?: string;
  label: string;
  onPress: () => void;
}) => (
  <View style={styles.row}>
    {prompt ? (
      <AppText variant="small" tone="muted">
        {prompt}
      </AppText>
    ) : null}
    <Pressable accessibilityRole="link" onPress={onPress} hitSlop={8} style={styles.link}>
      {({ pressed }) => (
        <AppText variant="smallStrong" style={[styles.label, pressed && { opacity: 0.6 }]}>
          {label}
        </AppText>
      )}
    </Pressable>
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.xs },
  link: { minHeight: MIN_TOUCH, justifyContent: "center" },
  label: { textDecorationLine: "underline" },
});
