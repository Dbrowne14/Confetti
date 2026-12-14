import "server-only";
import { revalidatePath } from "next/cache";
import type { PostgrestError } from "@supabase/supabase-js";
import { createClient } from "../supabase/server";

import type { ActionResult } from "./actionResult";
import {
  describeDatabaseError,
  GENERIC_ERROR,
  type CreatedResult,
  type SaveFailure,
} from "@confetti/core/errors";

// Messages are shared with the mobile app (@confetti/core/errors).
export {
  CIRCLE_GONE,
  DUPLICATE_CIRCLE,
  GENERIC_ERROR,
  NO_ONE_PICKED,
  PERSON_GONE,
  SESSION_ENDED,
} from "@confetti/core/errors";

export const ok = (): ActionResult => {
  // Every signed-in page reads people and circles through the shared layout.
  revalidatePath("/", "layout");
  return { success: true, error: null };
};

// Success with the new row's id (a new circle, before its "add people" step).
export const created = (id: number): CreatedResult => {
  revalidatePath("/", "layout");
  return { success: true, error: null, id };
};

export const failed = (error: string): SaveFailure => ({ success: false, error });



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
): SaveFailure => {
  const message = describeDatabaseError(error.code, messages);
  if (message) return failed(message);
  console.error(`${action} failed`, error.code, error.message);
  return failed(GENERIC_ERROR);
};
