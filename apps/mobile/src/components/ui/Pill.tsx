import { Pressable, StyleSheet, View } from "react-native";
import { colours, radius, shadows, space } from "@/theme";
import { AppText } from "./AppText";

type PillProps = {
  label: string;
  isSelected: boolean;
  onPress: () => void;
  colour?: string;
};

// Filter chip, as the web's Pill (circle filters on Calendar and Upcoming).
export const Pill = ({ label, isSelected, onPress, colour }: PillProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ selected: isSelected }}
    onPress={onPress}
    hitSlop={{ top: 4, bottom: 4 }}
    style={({ pressed }) => [
      styles.base,
      isSelected ? styles.selected : styles.idle,
      pressed && !isSelected && styles.pressed,
    ]}
  >
    {colour ? <View style={[styles.dot, { backgroundColor: colour }]} /> : null}
    <AppText
      variant={isSelected ? "smallStrong" : "small"}
      tone={isSelected ? "inverse" : "muted"}
      numberOfLines={1}
    >
      {label}
    </AppText>
  </Pressable>
);

const styles = StyleSheet.create({
  base: {
    height: 36,
    paddingHorizontal: space.lg,
    borderRadius: radius.full,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
  },
  idle: { backgroundColor: colours.surface, borderColor: colours.border },
  selected: {
    backgroundColor: colours.ink,
    borderColor: colours.ink,
    boxShadow: shadows.raised,
  },
  pressed: { backgroundColor: colours.active },
  dot: { width: 8, height: 8, borderRadius: radius.full },
});
