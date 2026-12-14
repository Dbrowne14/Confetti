// The five circle colours. A circle's colour is always one of these; its
// tint fills calendar days whose birthdays all share that circle.
//
// Circles saved before the palette existed may hold any hex colour. They are
// shown as the nearest palette colour by hue (toPaletteColour), and the
// 20261212120000_circle_palette migration rewrites them the same way.
import { colours } from "./tokens";

export type PaletteColour = {
  name: "Red" | "Navy" | "Sage" | "Amber" | "Lavender";
  colour: string;
  tint: string;
};

export const CIRCLE_PALETTE: readonly PaletteColour[] = [
  { name: "Red", colour: "#c0492f", tint: "#edc3b8" },
  { name: "Navy", colour: "#2e4a6b", tint: "#c3cedc" },
  { name: "Sage", colour: "#6e9e6a", tint: "#cde0c9" },
  { name: "Amber", colour: "#e0a33c", tint: "#f2d8a6" },
  { name: "Lavender", colour: "#bfa8e8", tint: "#ddd0f3" },
];

// Uncategorised birthdays: a sand dot on the calendar, a pale sand disc in
// lists. Days with them always use the neutral fill.
export const UNCATEGORISED_COLOUR = {
  dot: "#a88c6e",
  disc: "#e8dbc6",
} as const;

export const NEUTRAL_DAY_FILL = colours.neutral;

// Black, white and greys have no hue; they map to Navy, the darkest colour.
const ACHROMATIC_FALLBACK = 1;
const ACHROMATIC_CHROMA = 0.08;

// Hue in degrees (0–360), or null for a colour with no meaningful hue.
export const getHue = (hex: string): number | null => {
  const value = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16) / 255);
  if ([r, g, b].some(Number.isNaN)) return null;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const chroma = max - min;
  if (chroma < ACHROMATIC_CHROMA) return null;
  const hue =
    max === r ? ((g - b) / chroma) % 6 : max === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4;
  return (hue * 60 + 360) % 360;
};

const hueDistance = (a: number, b: number) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};

export const findPaletteColour = (hex: string) =>
  CIRCLE_PALETTE.find((entry) => entry.colour === hex.toLowerCase());

export const isPaletteColour = (hex: string) => findPaletteColour(hex) !== undefined;

// The palette colour for any hex colour: itself if it's in the palette,
// otherwise the nearest by hue (greys and black: Navy).
export const toPaletteColour = (hex: string): PaletteColour => {
  const exact = findPaletteColour(hex);
  if (exact) return exact;
  const hue = getHue(hex);
  if (hue === null) return CIRCLE_PALETTE[ACHROMATIC_FALLBACK];
  let nearest = CIRCLE_PALETTE[0];
  for (const entry of CIRCLE_PALETTE) {
    if (hueDistance(hue, getHue(entry.colour)!) < hueDistance(hue, getHue(nearest.colour)!)) {
      nearest = entry;
    }
  }
  return nearest;
};

// The day fill for a circle colour.
export const getCircleTint = (hex: string) => toPaletteColour(hex).tint;
