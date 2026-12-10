"use server";

import { toPersonColumns } from "@confetti/core/database";
import { parseNewPersonFormData } from "./dataParsing";
import type { ActionResult } from "./actionResult";
import { databaseError, failed, getSignedInClient, ok, SESSION_ENDED } from "./actionHelpers";

const circleGone = "That circle no longer exists. Choose another.";

export const addPerson = async (formData: FormData): Promise<ActionResult> => {
  const { supabase, userId } = await getSignedInClient();
  if (!userId) return failed(SESSION_ENDED);

  const parsed = parseNewPersonFormData(formData);
  if (!parsed.ok) return failed(parsed.error);
  const { giftNotes, ...details } = parsed.data;

  const { error } = await supabase.from("people").insert({
    user_id: userId,
    ...toPersonColumns(details),
    gift_notes: giftNotes,
  });
  if (error) return databaseError("addPerson", error, { foreignKey: circleGone });
  return ok();
};
