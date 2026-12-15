"use server";

import { isValidId, parseCircleFormData } from "./dataParsing";
import type { ActionResult } from "./actionResult";
import { planColourSave } from "@confetti/core/palette";
import { toCircleColumns } from "@confetti/core/validation/records";
import {
  databaseError,
  failed,
  getSignedInClient,
  GENERIC_ERROR,
  ok,
  SESSION_ENDED,
  DUPLICATE_CIRCLE,
  CIRCLE_GONE,
} from "./actionHelpers";
import { colourClashMessage, loadCircles } from "./circleColours";

// Saves a circle's name and colour. Keeping its colour always saves (even a
// circle flagged from an old clash); a different colour must be free. A
// flagged circle whose colour has become free claims it.
export const editCircle = async (
  circleId: number,
  formData: FormData,
): Promise<ActionResult> => {
  if (!isValidId(circleId)) return failed(CIRCLE_GONE);
  const { supabase, userId } = await getSignedInClient();
  if (!userId) return failed(SESSION_ENDED);

  const parsed = parseCircleFormData(formData);
  if (!parsed.ok) return failed(parsed.error);

  const circles = await loadCircles(supabase);
  if (!circles) return failed(GENERIC_ERROR);
  const editing = circles.find((circle) => circle.id === circleId);
  if (!editing) return failed(CIRCLE_GONE);
  const plan = planColourSave(parsed.data.colourKey, circles, editing);
  if (plan.error) return failed(plan.error);

  const { data, error } = await supabase
    .from("circles")
    .update({
      ...toCircleColumns(parsed.data),
      ...(plan.claim ? { needs_colour: false as const } : {}),
    })
    .eq("id", circleId)
    .eq("user_id", userId)
    .select("id");
  if (error) {
    const clash = await colourClashMessage(supabase, error, parsed.data.colourKey, circleId);
    if (clash) return failed(clash);
    return databaseError("editCircle", error, { duplicate: DUPLICATE_CIRCLE });
  }
  if (data.length === 0) return failed(CIRCLE_GONE);
  return ok();
};
