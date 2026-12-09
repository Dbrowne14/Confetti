"use server";

import { isValidId } from "./dataParsing";
import type { ActionResult } from "./actionResult";
import {
  databaseError,
  failed,
  getSignedInClient,
  ok,
  SESSION_ENDED,
  PERSON_GONE,
} from "./actionHelpers";

export const deletePerson = async (personId: number): Promise<ActionResult> => {
  if (!isValidId(personId)) return failed(PERSON_GONE);
  const { supabase, userId } = await getSignedInClient();
  if (!userId) return failed(SESSION_ENDED);

  const { data, error } = await supabase
    .from("people")
    .delete()
    .eq("id", personId)
    .eq("user_id", userId)
    .select("id");
  if (error) return databaseError("deletePerson", error);
  if (data.length === 0) return failed(PERSON_GONE);
  return ok();
};
