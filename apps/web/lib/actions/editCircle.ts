"use server";

import { isValidId, parseCircleFormData } from "./dataParsing";
import type { ActionResult } from "./actionResult";
import {
  databaseError,
  failed,
  getSignedInClient,
  ok,
  SESSION_ENDED,
  DUPLICATE_CIRCLE,
  CIRCLE_GONE,
} from "./actionHelpers";

export const editCircle = async (
  circleId: number,
  formData: FormData,
): Promise<ActionResult> => {
  if (!isValidId(circleId)) return failed(CIRCLE_GONE);
  const { supabase, userId } = await getSignedInClient();
  if (!userId) return failed(SESSION_ENDED);

  const parsed = parseCircleFormData(formData);
  if (!parsed.ok) return failed(parsed.error);

  const { data, error } = await supabase
    .from("circles")
    .update(parsed.data)
    .eq("id", circleId)
    .eq("user_id", userId)
    .select("id");
  if (error) return databaseError("editCircle", error, { duplicate: DUPLICATE_CIRCLE });
  if (data.length === 0) return failed(CIRCLE_GONE);
  return ok();
};
