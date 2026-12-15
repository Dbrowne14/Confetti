"use server";

import { parseCircleFormData } from "./dataParsing";
import type { CreatedResult } from "@confetti/core/errors";
import { planColourSave } from "@confetti/core/palette";
import { toCircleColumns } from "@confetti/core/validation/records";
import {
  created,
  databaseError,
  failed,
  getSignedInClient,
  GENERIC_ERROR,
  SESSION_ENDED,
  DUPLICATE_CIRCLE,
} from "./actionHelpers";
import { colourClashMessage, loadCircles } from "./circleColours";

// Returns the new circle's id, for step 2 (adding people to it). The colour
// must be free: checked here first, and by the database's unique rule.
export const addCircle = async (formData: FormData): Promise<CreatedResult> => {
  const { supabase, userId } = await getSignedInClient();
  if (!userId) return failed(SESSION_ENDED);

  const parsed = parseCircleFormData(formData);
  if (!parsed.ok) return failed(parsed.error);

  const circles = await loadCircles(supabase);
  if (!circles) return failed(GENERIC_ERROR);
  const plan = planColourSave(parsed.data.colourKey, circles);
  if (plan.error) return failed(plan.error);

  const { data, error } = await supabase
    .from("circles")
    .insert({ user_id: userId, ...toCircleColumns(parsed.data) })
    .select("id")
    .single();
  if (error) {
    const clash = await colourClashMessage(supabase, error, parsed.data.colourKey);
    if (clash) return failed(clash);
    return databaseError("addCircle", error, { duplicate: DUPLICATE_CIRCLE });
  }
  return created(data.id);
};
