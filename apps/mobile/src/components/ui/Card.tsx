import { Pressable, StyleSheet, View, type PressableProps, type ViewProps } from "react-native";
import { colours, radius, space } from "@/theme";

// Surface card with a hairline border, as the web's list rows and panels.
export const Card = ({ style, ...rest }: ViewProps) => (
  <View style={[styles.card, style]} {...rest} />
);

// A card that opens something (a profile, a circle).
export const PressableCard = ({
  children,
  ...rest
}: Omit<PressableProps, "style"> & { children: React.ReactNode }) => (
  <Pressable
    accessibilityRole="button"
    style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
    {...rest}
  >
    {children}
  </Pressable>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colours.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colours.border,
    padding: space.md,
  },
  row: { flexDirection: "row", alignItems: "center", gap: space.md },
  pressed: { backgroundColor: colours.active },
});
