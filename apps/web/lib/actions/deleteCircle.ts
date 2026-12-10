"use server";

import { isValidId } from "./dataParsing";
import type { ActionResult } from "./actionResult";
import {
  databaseError,
  failed,
  getSignedInClient,
  ok,
  SESSION_ENDED,
  CIRCLE_GONE,
} from "./actionHelpers";

// Deletes the circle only. Its people stay, as Uncategorised: the foreign key
// is ON DELETE SET NULL (circle_id) (migration 20261209120100).
export const deleteCircle = async (circleId: number): Promise<ActionResult> => {
  if (!isValidId(circleId)) return failed(CIRCLE_GONE);
  const { supabase, userId } = await getSignedInClient();
  if (!userId) return failed(SESSION_ENDED);

  const { data, error } = await supabase
    .from("circles")
    .delete()
    .eq("id", circleId)
    .eq("user_id", userId)
    .select("id");
  if (error) return databaseError("deleteCircle", error);
  if (data.length === 0) return failed(CIRCLE_GONE);
  return ok();
};
