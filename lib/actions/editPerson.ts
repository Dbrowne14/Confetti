"use server";

import { isValidId, parsePersonFormData } from "./dataParsing";
import type { ActionResult } from "./actionResult";
import {
  databaseError,
  failed,
  getSignedInClient,
  ok,
  SESSION_ENDED,
  PERSON_GONE,
} from "./actionHelpers";

// Name, date and circle. Gift notes have their own action (updateGiftNotes).
export const editPerson = async (
  personId: number,
  formData: FormData,
): Promise<ActionResult> => {
  if (!isValidId(personId)) return failed(PERSON_GONE);
  const { supabase, userId } = await getSignedInClient();
  if (!userId) return failed(SESSION_ENDED);

  const parsed = parsePersonFormData(formData);
  if (!parsed.ok) return failed(parsed.error);
  const { firstName, surname, birthDay, birthMonth, birthYear, circleId } = parsed.data;

  const { data, error } = await supabase
    .from("people")
    .update({
      first_name: firstName,
      surname,
      birth_day: birthDay,
      birth_month: birthMonth,
      birth_year: birthYear,
      circle_id: circleId,
    })
    .eq("id", personId)
    .eq("user_id", userId)
    .select("id");
  if (error) {
    return databaseError("editPerson", error, {
      foreignKey: "That circle no longer exists. Choose another.",
    });
  }
  // RLS hides other users' rows, so "not yours" also lands here.
  if (data.length === 0) return failed(PERSON_GONE);
  return ok();
};
