import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { AppText } from "@/components/ui/AppText";
import { colours, fontFamily, MIN_TOUCH } from "@/theme";

// A 56pt sheet header: coral Cancel on the left, the title centred (New
// circle, Add to Uni). Swiping the sheet down also cancels.
export const ModalHeader = ({
  title,
  onCancel = () => router.back(),
}: {
  title: string;
  onCancel?: () => void;
}) => (
  <View style={styles.row}>
    <Pressable
      accessibilityRole="button"
      onPress={onCancel}
      hitSlop={8}
      style={({ pressed }) => [styles.side, pressed && styles.pressed]}
    >
      <AppText style={styles.cancel}>Cancel</AppText>
    </Pressable>
    <AppText style={styles.title} accessibilityRole="header" numberOfLines={1}>
      {title}
    </AppText>
    <View style={styles.side} />
  </View>
);

const styles = StyleSheet.create({
  row: { height: 56, flexDirection: "row", alignItems: "center" },
  side: { width: 72, minHeight: MIN_TOUCH, justifyContent: "center" },
  pressed: { opacity: 0.6 },
  cancel: { fontFamily: fontFamily.semibold, fontSize: 16, lineHeight: 21, color: colours.coral },
  title: {
    flex: 1,
    textAlign: "center",
    fontFamily: fontFamily.bold,
    fontSize: 16,
    lineHeight: 21,
    color: colours.ink,
  },
});
