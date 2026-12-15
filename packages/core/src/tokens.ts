// Confetti design tokens: the one list of brand values for web and mobile.
//
// The web app's Tailwind theme (apps/web/app/globals.css, @theme) repeats
// these values because Tailwind reads CSS, not TypeScript. A test
// (apps/web/tests/tokens.test.ts) fails if the two drift apart, so change a
// value here and in globals.css together.

export const colours = {
  // Core palette
  bg: "#f5eee2", // warm main background
  surface: "#fbf7f0", // off-white surfaces (nav pill, cards)
  ink: "#3b2419", // dark ink / primary text
  muted: "#6b4e3e", // muted text + inactive icons
  border: "#e8e1d3", // hairline borders
  active: "#efe8e0", // active navigation background
  coral: "#f5866b", // coral accent (Add birthday)
  danger: "#c2462c", // destructive text (Delete)
  // Auth & account additions
  placeholder: "#a39789", // input placeholder text
  group: "#fbf3e8", // settings row groups
  success: "#6e9e6a", // success dot + banner border
  dangerStrong: "#7e2a18", // error banner text
  // Phase 7.5 mobile rework additions
  raised: "#fffdf9", // selected tab pill, calendar dot rings, count bubble
  outOfMonth: "#7d6858", // calendar day numbers outside the shown month
  neutral: "#efe6d8", // calendar day with mixed or Uncategorised birthdays
  tabBar: "rgba(230,218,201,0.94)", // mobile tab bar background
  line: "rgba(59,36,25,0.10)", // card and tab bar borders
  // Phase 7.9: the user's own birthday (coral is reserved for it and actions)
  coralLight: "#fde7df", // own-birthday rows and the logo's disc
} as const;

// Decorative pastels (auth illustrations, success accents). Circles use the
// five-colour palette in palette.ts instead.
export const circleColours = {
  pink: "#f2b6c6",
  blue: "#a7c5e9",
  purple: "#cbbcee",
  yellow: "#f0ce8a",
  green: "#b3d5a8",
} as const;

// CSS box-shadow strings. React Native (new architecture) accepts the same
// syntax in its `boxShadow` style.
export const shadows = {
  pill: "0 1px 2px rgb(59 36 25 / 0.04), 0 6px 18px -8px rgb(59 36 25 / 0.16)",
  raised: "0 1px 2px rgb(59 36 25 / 0.06), 0 8px 20px -8px rgb(59 36 25 / 0.24)",
} as const;

// Font families (Google Fonts). Web loads them with next/font; mobile will
// bundle the same families.
export const fonts = {
  sans: "Geist", // body and UI
  serif: "Fraunces", // headings and brand
  mono: "Geist Mono",
} as const;

// Text colours used on top of a circle colour (see colour.ts).
export const onColourText = {
  dark: colours.ink,
  light: colours.surface,
} as const;
