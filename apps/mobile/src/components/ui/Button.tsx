import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps } from "react-native";
import { colours, MIN_TOUCH, radius, shadows, space } from "@/theme";
import { AppText } from "./AppText";

type Variant = "primary" | "accent" | "secondary" | "dashed" | "danger";

const variants = {
  primary: { backgroundColor: colours.ink, borderColor: colours.ink, text: colours.surface },
  accent: { backgroundColor: colours.coral, borderColor: colours.coral, text: colours.ink },
  secondary: { backgroundColor: colours.surface, borderColor: colours.border, text: colours.ink },
  dashed: { backgroundColor: "transparent", borderColor: colours.muted, text: colours.ink },
  danger: { backgroundColor: colours.surface, borderColor: colours.border, text: colours.danger },
} as const;

type ButtonProps = Omit<PressableProps, "children" | "style"> & {
  label: string;
  variant?: Variant;
  loading?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
};

export const Button = ({
  label,
  variant = "primary",
  loading = false,
  disabled,
  icon,
  fullWidth = true,
  ...rest
}: ButtonProps) => {
  const tone = variants[variant];
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: tone.backgroundColor,
          borderColor: tone.borderColor,
          borderStyle: variant === "dashed" ? "dashed" : "solid",
          alignSelf: fullWidth ? "stretch" : "flex-start",
          opacity: isDisabled ? 0.5 : pressed ? 0.8 : 1,
        },
        (variant === "primary" || variant === "accent") && styles.raised,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={tone.text} />
      ) : (
        <View style={styles.content}>
          {icon}
          <AppText variant="bodyStrong" style={{ color: tone.text }}>
            {label}
          </AppText>
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH + 4,
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: space.xl,
    alignItems: "center",
    justifyContent: "center",
  },
  raised: { boxShadow: shadows.raised },
  content: { flexDirection: "row", alignItems: "center", gap: space.sm },
});
