import { Pressable, StyleSheet, type PressableProps } from "react-native";
import { colours, MIN_TOUCH, radius } from "@/theme";

type IconButtonProps = Omit<PressableProps, "children" | "style"> & {
  // Required: an icon has no visible text for screen readers.
  accessibilityLabel: string;
  children: React.ReactNode;
  variant?: "surface" | "plain";
};

// A round icon-only button with a full 44pt touch target.
export const IconButton = ({ children, variant = "surface", ...rest }: IconButtonProps) => (
  <Pressable
    accessibilityRole="button"
    hitSlop={4}
    style={({ pressed }) => [
      styles.base,
      variant === "surface" && styles.surface,
      pressed && styles.pressed,
    ]}
    {...rest}
  >
    {children}
  </Pressable>
);

const styles = StyleSheet.create({
  base: {
    width: MIN_TOUCH - 4,
    height: MIN_TOUCH - 4,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  surface: {
    backgroundColor: colours.surface,
    borderWidth: 1,
    borderColor: colours.border,
  },
  pressed: { backgroundColor: colours.active },
});
