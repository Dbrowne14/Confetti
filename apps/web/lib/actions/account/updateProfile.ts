"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { readString } from "@/lib/actions/formData";
import { validateName } from "@confetti/core/validation/auth";
import { isValidTimeZone } from "@confetti/core/timeZones";
import { FormState } from "../formState";

// The row is keyed by the session's user ID, never by client input; RLS
// enforces the same rule in the database.
const saveProfile = async (
  changes: { display_name: string } | { time_zone: string },
): Promise<string | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return "Your session has ended. Log in again.";

  const { error } = await supabase
    .from("profiles")
    .upsert({ id: userId, ...changes }, { onConflict: "id" });
  if (error) {
    console.error("profile update failed", error.code, error.message);
    return "We couldn’t save that just now. Please try again.";
  }
  revalidatePath("/", "layout");
  return null;
};

export const updateDisplayName = async (
  _previous: FormState<"name">,
  formData: FormData,
): Promise<FormState<"name">> => {
  const name = readString(formData, "name").trim();
  const nameError = validateName(name);
  if (nameError) return { fieldErrors: { name: nameError }, at: Date.now() };

  const error = await saveProfile({ display_name: name });
  if (error) return { formError: error, at: Date.now() };
  return { success: "Name updated", at: Date.now() };
};

export const updateTimeZone = async (
  _previous: FormState<"timeZone">,
  formData: FormData,
): Promise<FormState<"timeZone">> => {
  const timeZone = readString(formData, "timeZone");
  if (!isValidTimeZone(timeZone)) {
    return { fieldErrors: { timeZone: "Choose a time zone from the list." }, at: Date.now() };
  }

  const error = await saveProfile({ time_zone: timeZone });
  if (error) return { formError: error, at: Date.now() };
  return { success: "Time zone updated", at: Date.now() };
};
