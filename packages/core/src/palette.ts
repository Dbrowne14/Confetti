// The ten circle colours (Phase 7.9). Each circle owns one, and no two of a
// user's circles share one, so the calendar stays easy to read. A circle
// stores the colour's key (`circles.colour_key`), so the shades can be
// retuned here without changing any data.
//
// Coral (#f5866b) is not a circle colour: it's the action colour and is
// reserved for the user's own birthday.
import { colours } from "./tokens";
import type { Circle } from "./types";

export const CIRCLE_COLOUR_KEYS = [
  "red",
  "amber",
  "olive",
  "sage",
  "teal",
  "sky",
  "navy",
  "lavender",
  "plum",
  "rose",
] as const;

export type CircleColourKey = (typeof CIRCLE_COLOUR_KEYS)[number];

export type PaletteColour = {
  key: CircleColourKey;
  name: string;
  colour: string;
  tint: string; // calendar day fill
  discText: string; // text on a date disc in this colour
};

const CREAM = colours.raised;
const INK = colours.ink;

// In the order every picker shows them.
export const CIRCLE_PALETTE: readonly PaletteColour[] = [
  { key: "red", name: "Red", colour: "#c0492f", tint: "#edc3b8", discText: CREAM },
  { key: "amber", name: "Amber", colour: "#e0a33c", tint: "#f2d8a6", discText: INK },
  { key: "olive", name: "Olive", colour: "#8f8a35", tint: "#dedbb8", discText: INK },
  { key: "sage", name: "Sage", colour: "#6e9e6a", tint: "#cde0c9", discText: INK },
  { key: "teal", name: "Teal", colour: "#2a7b78", tint: "#bedad6", discText: CREAM },
  { key: "sky", name: "Sky", colour: "#79add6", tint: "#d3e4f2", discText: INK },
  { key: "navy", name: "Navy", colour: "#2e4a6b", tint: "#c3cedc", discText: CREAM },
  { key: "lavender", name: "Lavender", colour: "#bfa8e8", tint: "#ddd0f3", discText: INK },
  { key: "plum", name: "Plum", colour: "#7b3d6b", tint: "#dec3d6", discText: CREAM },
  { key: "rose", name: "Rose", colour: "#e68fab", tint: "#f7d3de", discText: INK },
];

export const PALETTE_SIZE = CIRCLE_PALETTE.length;

// Uncategorised birthdays: a sand dot on the calendar, a pale sand disc in
// lists. Days with them always use the neutral fill.
export const UNCATEGORISED_COLOUR = {
  dot: "#a88c6e",
  disc: "#e8dbc6",
} as const;

export const NEUTRAL_DAY_FILL = colours.neutral;

export const isCircleColourKey = (value: unknown): value is CircleColourKey =>
  typeof value === "string" && (CIRCLE_COLOUR_KEYS as readonly string[]).includes(value);

export const getPaletteColour = (key: CircleColourKey): PaletteColour =>
  CIRCLE_PALETTE.find((entry) => entry.key === key)!;

// The palette colour for a stored hex value, if it is one (rows saved
// before colour keys existed).
export const findPaletteColourByHex = (hex: string) =>
  CIRCLE_PALETTE.find((entry) => entry.colour === hex.toLowerCase());

// The colour a circle row is shown in: its key, or for a row saved before
// the key existed, its hex. Anything else (not expected: the database only
// allows palette colours) shows as Navy.
export const resolveCircleColour = (key: string | null, hex: string): PaletteColour =>
  (isCircleColourKey(key) ? getPaletteColour(key) : undefined) ??
  findPaletteColourByHex(hex) ??
  getPaletteColour("navy");

// The day fill and disc text for a circle's (display) colour.
export const getCircleTint = (hex: string) =>
  (findPaletteColourByHex(hex) ?? getPaletteColour("navy")).tint;
export const getDiscText = (hex: string) =>
  (findPaletteColourByHex(hex) ?? getPaletteColour("navy")).discText;

// ---- One colour per circle --------------------------------------------------
// A circle flagged `needsColour` (it shared a colour before Phase 7.9, or is
// past the tenth) doesn't hold its colour: it's free for anyone to pick.

export type ColourAvailability = PaletteColour &
  (
    | { status: "available" }
    | { status: "current" } // the colour of the circle being edited
    | { status: "taken"; takenBy: string } // the circle using it
  );

const holdsColour = (circle: Circle) => !circle.needsColour;

// Every palette colour, in order, with whether it can be picked.
export const getAvailableColours = (
  circles: Circle[],
  editingCircleId?: number,
): ColourAvailability[] =>
  CIRCLE_PALETTE.map((entry) => {
    const editing = circles.find((circle) => circle.id === editingCircleId);
    if (editing && holdsColour(editing) && editing.colourKey === entry.key) {
      return { ...entry, status: "current" };
    }
    const owner = circles.find(
      (circle) =>
        circle.id !== editingCircleId && holdsColour(circle) && circle.colourKey === entry.key,
    );
    return owner ? { ...entry, status: "taken", takenBy: owner.name } : { ...entry, status: "available" };
  });

// How many colours a new circle could use: "5 of 10 free".
export const countFreeColours = (circles: Circle[]) =>
  getAvailableColours(circles).filter((entry) => entry.status === "available").length;

export const formatFreeColours = (free: number) => `${free} of ${PALETTE_SIZE} free`;

export const formatColourTaken = (colourName: string, circleName: string) =>
  `${colourName} is already used by ${circleName}.`;

// The hint under the picker after tapping a taken colour.
export const formatTakenHint = (colourName: string, circleName: string) =>
  `${colourName} is used by ${circleName}. Each circle has its own colour, so the calendar stays easy to read.`;

// Under the picker when editing a circle. A circle flagged from an old
// clash is told so instead.
export const formatEditColourNote = (circle: Circle, circles: Circle[]) => {
  const colourName = getPaletteColour(circle.colourKey).name;
  if (circle.needsColour) {
    const holder = circles.find(
      (other) => other.id !== circle.id && !other.needsColour && other.colourKey === circle.colourKey,
    );
    if (holder) return `${holder.name} also uses ${colourName}. Pick a free colour for ${circle.name}.`;
  }
  return `${circle.name} keeps ${colourName} unless you pick a free colour. Changing it frees ${colourName} for other circles straight away.`;
};

export const ALL_COLOURS_USED = {
  title: `All ${PALETTE_SIZE} colours are in use`,
  body: "To make a new circle, free a colour by changing or deleting one.",
} as const;

// Null when `key` can be saved for the circle being created (no id) or
// edited, otherwise the message to show. Both apps call this before writing;
// the database enforces the same rule.
export const validateCircleColour = (
  key: CircleColourKey,
  circles: Circle[],
  editingCircleId?: number,
): string | null => {
  const entry = getAvailableColours(circles, editingCircleId).find((c) => c.key === key)!;
  return entry.status === "taken" ? formatColourTaken(entry.name, entry.takenBy) : null;
};

// What saving `key` for a circle means: an error to show, or whether the
// save also claims the circle's own colour (clears `needsColour`).
// - new circle, or a different colour: the colour must be free.
// - same colour, circle not flagged: nothing to check (rename only).
// - same colour, flagged: claim it if it's free now; if another circle still
//   holds it, save the rest and leave the flag (renaming must still work).
export const planColourSave = (
  key: CircleColourKey,
  circles: Circle[],
  editing?: Circle,
): { error: string | null; claim: boolean } => {
  if (!editing || key !== editing.colourKey) {
    return { error: validateCircleColour(key, circles, editing?.id), claim: false };
  }
  if (!editing.needsColour) return { error: null, claim: false };
  return { error: null, claim: validateCircleColour(key, circles, editing.id) === null };
};

// ---- Clashes left from before Phase 7.9 ------------------------------------

export type ColourClash = {
  circle: Circle; // the circle that needs a new colour
  sharedWith: Circle | null; // the circle that kept the colour, if any
  colourName: string;
};

// One entry per flagged circle, in the circles' order.
export const getColourClashes = (circles: Circle[]): ColourClash[] =>
  circles
    .filter((circle) => circle.needsColour)
    .map((circle) => ({
      circle,
      sharedWith:
        circles.find((other) => !other.needsColour && other.colourKey === circle.colourKey) ??
        null,
      colourName: getPaletteColour(circle.colourKey).name,
    }));

// The clash card: "Two circles share Lavender" / "Test For Web and Uni look
// the same on your calendar. Pick a new colour for one." / "Choose a colour
// for Uni". A circle past the tenth has no partner to name. With no colour
// free, the only way out is deleting a circle, so there's no action.
export const formatColourClash = (
  { circle, sharedWith, colourName }: ColourClash,
  freeColours: number,
) => ({
  title: sharedWith ? `Two circles share ${colourName}` : `${circle.name} needs its own colour`,
  body:
    freeColours === 0
      ? `All ${PALETTE_SIZE} colours are in use, so ${circle.name} can’t have its own yet. Delete a circle to free one.`
      : sharedWith
        ? `${sharedWith.name} and ${circle.name} look the same on your calendar. Pick a new colour for one.`
        : `Each circle has its own colour. Pick a free one for ${circle.name}.`,
  action: freeColours === 0 ? null : `Choose a colour for ${circle.name}`,
});
