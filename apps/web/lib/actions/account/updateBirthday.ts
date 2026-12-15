"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { readString } from "@/lib/actions/formData";
import { getIsoDateInTimeZone, parseIsoDate } from "@confetti/core/dates";
import { parseOwnBirthdayInput, toOwnBirthdayColumns } from "@confetti/core/ownBirthday";
import { isValidTimeZone } from "@confetti/core/timeZones";
import { FormState } from "../formState";

// Save or remove the user's own birthday (Phase 7.9). The row is the
// session user's profile, never one named by the client; RLS enforces the
// same rule, and the database repeats the date checks.
export const updateBirthday = async (
  _previous: FormState<"date" | "year">,
  formData: FormData,
): Promise<FormState<"date" | "year">> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { formError: "Your session has ended. Log in again.", at: Date.now() };

  const remove = readString(formData, "intent") === "remove";
  let columns = toOwnBirthdayColumns(null);
  if (!remove) {
    // "Today" for the year check is the user's own date, as everywhere.
    const profile = await supabase.from("profiles").select("time_zone").eq("id", userId).maybeSingle();
    const zone = profile.data?.time_zone;
    const today = parseIsoDate(getIsoDateInTimeZone(zone && isValidTimeZone(zone) ? zone : "UTC", new Date()));
    const parsed = parseOwnBirthdayInput(
      {
        month: readString(formData, "month"),
        day: readString(formData, "day"),
        year: readString(formData, "year"),
        showAge: readString(formData, "showAge") === "true",
      },
      today,
    );
    if (!parsed.ok) {
      const field = /year/i.test(parsed.error) ? "year" : "date";
      return { fieldErrors: { [field]: parsed.error }, at: Date.now() };
    }
    columns = toOwnBirthdayColumns(parsed.data);
  }

  const { data: rows, error } = await supabase
    .from("profiles")
    .update(columns)
    .eq("id", userId)
    .select("id");
  if (error || rows.length === 0) {
    if (error) console.error("birthday update failed", error.code, error.message);
    return { formError: "We couldn’t save that just now. Please try again.", at: Date.now() };
  }
  revalidatePath("/", "layout");
  return { success: remove ? "Birthday removed" : "Birthday saved", at: Date.now() };
};
