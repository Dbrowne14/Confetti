"use server";

import {
  parseReminderOverrides,
  toReminderOverrideColumns,
  type ReminderOverrides,
} from "@confetti/core/reminders";
import { isValidId } from "./dataParsing";
import type { ActionResult } from "./actionResult";
import {
  databaseError,
  failed,
  getSignedInClient,
  ok,
  PERSON_GONE,
  SESSION_ENDED,
} from "./actionHelpers";

// A person's own reminder choices, from their profile.
export const updatePersonReminders = async (
  personId: number,
  overrides: ReminderOverrides,
): Promise<ActionResult> => {
  if (!isValidId(personId)) return failed(PERSON_GONE);
  const parsed = parseReminderOverrides(overrides);
  if (!parsed) return failed("Those reminder choices aren’t valid. Refresh and try again.");
  const { supabase, userId } = await getSignedInClient();
  if (!userId) return failed(SESSION_ENDED);

  const { data, error } = await supabase
    .from("people")
    .update(toReminderOverrideColumns(parsed))
    .eq("id", personId)
    .eq("user_id", userId)
    .select("id");
  if (error) return databaseError("updatePersonReminders", error);
  if (data.length === 0) return failed(PERSON_GONE);
  return ok();
};
