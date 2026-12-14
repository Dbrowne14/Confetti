"use server";

import { parsePersonIds } from "@confetti/core/addPeople";
import { isValidId } from "./dataParsing";
import type { ActionResult } from "./actionResult";
import {
  CIRCLE_GONE,
  databaseError,
  failed,
  getSignedInClient,
  NO_ONE_PICKED,
  ok,
  PERSON_GONE,
  SESSION_ENDED,
} from "./actionHelpers";

// Puts these people in the circle (moving them from any other circle), in one
// update. RLS limits it to the user's own rows.
export const movePeopleToCircle = async (
  personIds: number[],
  circleId: number,
): Promise<ActionResult> => {
  if (!isValidId(circleId)) return failed(CIRCLE_GONE);
  const ids = parsePersonIds(personIds);
  if (!ids) return failed(NO_ONE_PICKED);
  const { supabase, userId } = await getSignedInClient();
  if (!userId) return failed(SESSION_ENDED);

  const { data, error } = await supabase
    .from("people")
    .update({ circle_id: circleId })
    .in("id", ids)
    .eq("user_id", userId)
    .select("id");
  if (error) {
    return databaseError("movePeopleToCircle", error, { foreignKey: CIRCLE_GONE });
  }
  if (data.length === 0) return failed(PERSON_GONE);
  return ok();
};
