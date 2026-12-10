// Confetti's mobile theme. Colours, shadows and font families come from the
// shared tokens in @confetti/core, so web and mobile stay in step; the rest
// (type scale, spacing, radii) are native sizes matched to the web design.

import type { TextStyle } from "react-native";
import { colours, shadows } from "@confetti/core/tokens";

export { colours, shadows };

// One fontFamily per loaded weight (React Native can't synthesise weights
// from a single family). Loaded in src/app/_layout.tsx.
export const fontFamily = {
  regular: "Geist_400Regular",
  medium: "Geist_500Medium",
  semibold: "Geist_600SemiBold",
  bold: "Geist_700Bold",
  extrabold: "Geist_800ExtraBold",
  serif: "Fraunces_600SemiBold",
} as const;

export const typography = {
  // Page titles ("Upcoming"), as the web's serif text-4xl.
  display: {
    fontFamily: fontFamily.serif,
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  // Sheet and screen titles ("Thursday 22 October").
  title: {
    fontFamily: fontFamily.serif,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  // The Confetti wordmark.
  brand: {
    fontFamily: fontFamily.serif,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.4,
  },
  heading: { fontFamily: fontFamily.semibold, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: fontFamily.regular, fontSize: 15, lineHeight: 21 },
  bodyStrong: { fontFamily: fontFamily.semibold, fontSize: 15, lineHeight: 21 },
  small: { fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  smallStrong: { fontFamily: fontFamily.semibold, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 14 },
  // Section labels ("NEXT UP", "THIS WEEK", "COMING UP"): bold small caps
  // with 0.14em tracking. One style everywhere.
  label: {
    fontFamily: fontFamily.bold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 11 * 0.14,
    textTransform: "uppercase",
  },
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

// 4-point spacing scale.
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12, // fields
  lg: 16, // cards
  xl: 24, // sheets
  full: 999,
} as const;

// Apple's minimum comfortable touch target.
export const MIN_TOUCH = 44;

// Horizontal page padding, as the web's px-5.
export const PAGE_PADDING = space.xl;
