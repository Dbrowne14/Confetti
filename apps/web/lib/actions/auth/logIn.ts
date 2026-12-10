"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { readString } from "@/lib/actions/formData";
import { normaliseEmail } from "@confetti/core/validation/auth";
import { clearAuthFlowCookies, setPendingSignup } from "@/lib/auth/flowCookies";
import { FormState } from "../formState";

export type LogInField = "email" | "password";

export const logIn = async (
  _previous: FormState<LogInField>,
  formData: FormData,
): Promise<FormState<LogInField>> => {
  const email = normaliseEmail(readString(formData, "email"));
  const password = readString(formData, "password");

  if (email === "" || password === "") {
    return {
      formError: "Enter your email and password.",
      at: Date.now(),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Only reachable with the correct password, so it doesn't reveal whether
    // an address is registered. Send them to "Check your inbox" to resend.
    if (error.code === "email_not_confirmed") {
      await setPendingSignup({ email, name: "", sentAt: null });
      redirect("/signup/check-email");
    }
    if (
      error.code === "over_request_rate_limit" ||
      error.status === 429
    ) {
      return {
        formError: "Too many attempts. Wait a minute, then try again.",
        at: Date.now(),
      };
    }
    // Same message whether the email exists or not.
    if (error.code === "invalid_credentials" || error.status === 400) {
      return {
        formError:
          "That email and password don’t match. Try again or reset your password.",
        fieldErrors: { password: "" },
        at: Date.now(),
      };
    }
    console.error("logIn failed", error.code, error.message);
    return {
      formError: "We couldn’t log you in just now. Please try again.",
      at: Date.now(),
    };
  }

  await clearAuthFlowCookies();
  redirect("/");
};
