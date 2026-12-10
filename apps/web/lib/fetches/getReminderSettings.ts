import { cache } from "react";
import { toReminderSettings } from "@confetti/core/reminders";
import { createClient } from "../supabase/server";

// The user's reminder settings (the defaults until they first save).
export const getReminderSettings = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("reminder_settings").select("*").maybeSingle();
  if (error) {
    throw new Error(`Failed to fetch reminder settings: ${error.message}`);
  }
  return toReminderSettings(data);
});
