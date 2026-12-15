import type { CircleColourKey } from "./palette";
// App-facing records shared by web and mobile (camelCase views of the
// database rows; see database.ts for the raw row shapes and mappers).

// A birthday record (public.people).
export type Person = {
  id: number;
  firstName: string;
  surname: string | null;
  birthMonth: number; // 1–12 (January = 1), unlike Date#getMonth()
  birthDay: number;
  birthYear: number | null; // null when the year is unknown
  circleId: number | null;
  giftNotes: string | null;
  // Per-person reminder choices; null follows the user's schedule.
  reminders: Record<"week_before" | "day_before" | "on_the_day", boolean | null>;
};

// A circle (public.circles).
export type Circle = {
  id: number;
  name: string;
  description: string | null;
  // The colour's key (Phase 7.9) and its hex, worked out from the key, for
  // drawing.
  colourKey: CircleColourKey;
  colour: string;
  // Shared its colour with an older circle before Phase 7.9 (or is past the
  // tenth): it still shows that colour but doesn't hold it, and the user is
  // asked to pick a new one.
  needsColour: boolean;
};
