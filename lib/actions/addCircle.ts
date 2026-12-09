"use server";

import { parseCircleFormData } from "./dataParsing";
import type { ActionResult } from "./actionResult";
import {
  databaseError,
  failed,
  getSignedInClient,
  ok,
  SESSION_ENDED,
  DUPLICATE_CIRCLE,
} from "./actionHelpers";

export const addCircle = async (formData: FormData): Promise<ActionResult> => {
  const { supabase, userId } = await getSignedInClient();
  if (!userId) return failed(SESSION_ENDED);

  const parsed = parseCircleFormData(formData);
  if (!parsed.ok) return failed(parsed.error);

  const { error } = await supabase
    .from("circles")
    .insert({ user_id: userId, ...parsed.data });
  if (error) return databaseError("addCircle", error, { duplicate: DUPLICATE_CIRCLE });
  return ok();
};
