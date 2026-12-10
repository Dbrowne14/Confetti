"use server";

import {
  parseReminderSettings,
  toReminderSettingsColumns,
  type ReminderSettings,
} from "@confetti/core/reminders";
import type { ActionResult } from "./actionResult";
import { databaseError, failed, getSignedInClient, ok, SESSION_ENDED } from "./actionHelpers";

// Saves the whole settings object (schedule, delivery time, channels). The
// row is created on first save; RLS limits it to the signed-in user.
export const saveReminderSettings = async (settings: ReminderSettings): Promise<ActionResult> => {
  const parsed = parseReminderSettings(settings);
  if (!parsed) return failed("Those reminder settings aren’t valid. Refresh and try again.");
  const { supabase, userId } = await getSignedInClient();
  if (!userId) return failed(SESSION_ENDED);

  const { error } = await supabase
    .from("reminder_settings")
    .upsert({ user_id: userId, ...toReminderSettingsColumns(parsed) }, { onConflict: "user_id" });
  if (error) return databaseError("saveReminderSettings", error);
  return ok();
};
