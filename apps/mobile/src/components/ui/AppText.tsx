import { Text, type TextProps } from "react-native";
import { colours, typography, type TypographyVariant } from "@/theme";

const tones = {
  ink: colours.ink,
  muted: colours.muted,
  danger: colours.danger,
  inverse: colours.surface,
} as const;

export type TextTone = keyof typeof tones;

type AppTextProps = TextProps & {
  variant?: TypographyVariant;
  tone?: TextTone;
};

// All text in the app goes through this, so fonts and colours stay on-brand.
// Text scales with the user's Dynamic Type setting, capped so layouts hold.
export const AppText = ({
  variant = "body",
  tone = "ink",
  style,
  maxFontSizeMultiplier = 1.6,
  ...rest
}: AppTextProps) => (
  <Text
    {...rest}
    maxFontSizeMultiplier={maxFontSizeMultiplier}
    style={[typography[variant], { color: tones[tone] }, style]}
  />
);
