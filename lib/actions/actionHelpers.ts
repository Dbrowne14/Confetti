import "server-only";
import { revalidatePath } from "next/cache";
import type { PostgrestError } from "@supabase/supabase-js";
import { createClient } from "../supabase/server";

import type { ActionResult } from "./actionResult";

export const ok = (): ActionResult => {
  // Every signed-in page reads people and circles through the shared layout.
  revalidatePath("/", "layout");
  return { success: true, error: null };
};

export const failed = (error: string): ActionResult => ({ success: false, error });

export const SESSION_ENDED = "Your session has ended. Log in again.";
export const GENERIC_ERROR = "Something went wrong. Please try again.";
export const PERSON_GONE = "That birthday no longer exists. Refresh and try again.";
export const CIRCLE_GONE = "That circle no longer exists. Refresh and try again.";
export const DUPLICATE_CIRCLE = "You already have a circle with this name.";


// The signed-in user's id from a verified session, or null. Server Actions
// check this themselves; RLS enforces the same rule again in the database.
export const getSignedInClient = async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = !error ? data?.claims?.sub : undefined;
  return { supabase, userId: typeof userId === "string" ? userId : null };
};

// A user-facing message for a database error. Raw Postgres messages are
// logged, never shown.
export const databaseError = (
  action: string,
  error: PostgrestError,
  messages: { duplicate?: string; foreignKey?: string } = {},
): ActionResult => {
  switch (error.code) {
    case "23505":
      if (messages.duplicate) return failed(messages.duplicate);
      break;
    case "23503":
      return failed(messages.foreignKey ?? "Something this refers to no longer exists. Refresh and try again.");
    case "23514":
    case "22P02":
      return failed("Some details aren’t valid. Check them and try again.");
  }
  console.error(`${action} failed`, error.code, error.message);
  return failed(GENERIC_ERROR);
};
