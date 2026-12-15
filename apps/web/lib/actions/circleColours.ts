import "server-only";
import type { PostgrestError } from "@supabase/supabase-js";
import { CIRCLE_COLUMNS, toCircle } from "@confetti/core/database";
import { COLOUR_TAKEN, isColourClash } from "@confetti/core/errors";
import { validateCircleColour, type CircleColourKey } from "@confetti/core/palette";
import type { Circle } from "@confetti/core/types";
import type { createClient } from "../supabase/server";

type Client = Awaited<ReturnType<typeof createClient>>;

// The user's circles as they are in the database now (RLS limits it to
// theirs), to check a colour against before saving.
export const loadCircles = async (supabase: Client): Promise<Circle[] | null> => {
  const { data, error } = await supabase.from("circles").select(CIRCLE_COLUMNS);
  if (error) {
    console.error("loadCircles failed", error.code, error.message);
    return null;
  }
  return data.map(toCircle);
};

// After the database refused a colour (another device saved it first):
// "Teal is already used by Work.", naming the circle when it can.
export const colourClashMessage = async (
  supabase: Client,
  error: PostgrestError,
  key: CircleColourKey,
  editingCircleId?: number,
): Promise<string | null> => {
  if (error.code !== "23505" || !isColourClash(error)) return null;
  const circles = await loadCircles(supabase);
  return (circles && validateCircleColour(key, circles, editingCircleId)) ?? COLOUR_TAKEN;
};
