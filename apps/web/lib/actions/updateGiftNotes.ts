"use server";

import { isValidId, parseGiftNotes } from "./dataParsing";
import type { ActionResult } from "./actionResult";
import {
  databaseError,
  failed,
  getSignedInClient,
  ok,
  SESSION_ENDED,
  PERSON_GONE,
} from "./actionHelpers";

// Saved from the profile, the home for a person's gift ideas.
export const updateGiftNotes = async (
  personId: number,
  notes: string,
): Promise<ActionResult> => {
  if (!isValidId(personId)) return failed(PERSON_GONE);
  const { supabase, userId } = await getSignedInClient();
  if (!userId) return failed(SESSION_ENDED);

  const parsed = parseGiftNotes(notes);
  if (!parsed.ok) return failed(parsed.error);

  const { data, error } = await supabase
    .from("people")
    .update({ gift_notes: parsed.data })
    .eq("id", personId)
    .eq("user_id", userId)
    .select("id");
  if (error) return databaseError("updateGiftNotes", error);
  if (data.length === 0) return failed(PERSON_GONE);
  return ok();
};
