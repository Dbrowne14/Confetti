"use server";

import { createClient } from "@/lib/supabase/server";
import { readString } from "@/lib/actions/formData";
import { validateNewPassword, validatePasswordConfirmation } from "@confetti/core/validation/auth";
import { FormState } from "../formState";

export type ChangePasswordField = "currentPassword" | "password" | "confirmPassword";

const wrongCurrent = "That’s not your current password.";

export const changePassword = async (
  _previous: FormState<ChangePasswordField>,
  formData: FormData,
): Promise<FormState<ChangePasswordField>> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) {
    return { formError: "Your session has ended. Log in again.", at: Date.now() };
  }

  const currentPassword = readString(formData, "currentPassword");
  const password = readString(formData, "password");
  const confirmPassword = readString(formData, "confirmPassword");

  const fieldErrors: FormState<ChangePasswordField>["fieldErrors"] = {};
  if (currentPassword === "") fieldErrors.currentPassword = "Enter your current password.";
  const passwordError = validateNewPassword(password, currentPassword);
  const confirmError = validatePasswordConfirmation(password, confirmPassword);
  if (passwordError) fieldErrors.password = passwordError;
  if (confirmError) fieldErrors.confirmPassword = confirmError;
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors, at: Date.now() };

  // Supabase checks the current password itself (supabase-js 2.102+).
  const { error } = await supabase.auth.updateUser({
    password,
    current_password: currentPassword,
  });

  if (error) {
    const message = error.message.toLowerCase();
    if (
      error.code === "invalid_credentials" ||
      error.code === "current_password_mismatch" ||
      message.includes("current password")
    ) {
      return { fieldErrors: { currentPassword: wrongCurrent }, at: Date.now() };
    }
    if (error.code === "same_password") {
      return {
        fieldErrors: {
          password: "Choose a password that’s different from your current one.",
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
    if (error.status === 429 || error.code === "over_request_rate_limit") {
      return {
        formError: "Too many attempts. Wait a minute, then try again.",
        at: Date.now(),
      };
    }
    console.error("changePassword failed", error.code, error.message);
    return {
      formError: "We couldn’t update your password just now. Please try again.",
      at: Date.now(),
    };
  }

  // Keep this device signed in; sign out every other session.
  const { error: signOutError } = await supabase.auth.signOut({ scope: "others" });
  if (signOutError) {
    console.error("signOut others failed", signOutError.code, signOutError.message);
  }

  return { success: "Password updated", at: Date.now() };
};
