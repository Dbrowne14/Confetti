"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { readString } from "@/lib/actions/formData";
import { validateNewPassword, validatePasswordConfirmation } from "@confetti/core/validation/auth";
import {
  clearAuthFlowCookies,
  hasRecoveryFlag,
} from "@/lib/auth/flowCookies";
import { FormState } from "../formState";

export type ResetField = "password" | "confirmPassword";

export const resetPassword = async (
  _previous: FormState<ResetField>,
  formData: FormData,
): Promise<FormState<ResetField>> => {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  // Only a session opened from a reset link may set a password without the
  // current one. Signed-in users use Account > Change password instead.
  if (!claims?.claims?.sub || !(await hasRecoveryFlag())) {
    redirect("/reset/expired");
  }

  const password = readString(formData, "password");
  const confirmPassword = readString(formData, "confirmPassword");
  const fieldErrors: FormState<ResetField>["fieldErrors"] = {};
  const passwordError = validateNewPassword(password);
  const confirmError = validatePasswordConfirmation(password, confirmPassword);
  if (passwordError) fieldErrors.password = passwordError;
  if (confirmError) fieldErrors.confirmPassword = confirmError;
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors, at: Date.now() };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") {
      return {
        fieldErrors: {
          password: "That’s your current password. Choose a new one.",
        },
        at: Date.now(),
      };
    }
    if (error.code === "weak_password") {
      return {
        fieldErrors: {
          password: "Choose a stronger password: at least 8 characters and a number.",
        },
        at: Date.now(),
      };
    }
    if (error.code === "session_not_found" || error.code === "session_expired") {
      redirect("/reset/expired");
    }
    console.error("reset updateUser failed", error.code, error.message);
    return {
      formError: "We couldn’t update your password just now. Please try again.",
      at: Date.now(),
    };
  }

  // Keep this device signed in and revoke every other session.
  const { error: signOutError } = await supabase.auth.signOut({ scope: "others" });
  if (signOutError) {
    console.error("signOut others failed", signOutError.code, signOutError.message);
  }

  await clearAuthFlowCookies();
  redirect("/reset/done");
};
