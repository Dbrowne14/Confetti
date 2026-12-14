"use server";

import { parseCircleFormData } from "./dataParsing";
import type { CreatedResult } from "@confetti/core/errors";
import {
  created,
  databaseError,
  failed,
  getSignedInClient,
  SESSION_ENDED,
  DUPLICATE_CIRCLE,
} from "./actionHelpers";

// Returns the new circle's id, for step 2 (adding people to it).
export const addCircle = async (formData: FormData): Promise<CreatedResult> => {
  const { supabase, userId } = await getSignedInClient();
  if (!userId) return failed(SESSION_ENDED);

  const parsed = parseCircleFormData(formData);
  if (!parsed.ok) return failed(parsed.error);

  const { data, error } = await supabase
    .from("circles")
    .insert({ user_id: userId, ...parsed.data })
    .select("id")
    .single();
  if (error) return databaseError("addCircle", error, { duplicate: DUPLICATE_CIRCLE });
  return created(data.id);
};
