"use server";

import { createClient } from "@/lib/supabase/server";
import {
  cooldownFrom,
  getPendingSignup,
  RESEND_COOLDOWN_SECONDS,
  setPendingSignup,
} from "@/lib/auth/flowCookies";
import { getAuthConfirmUrl } from "@/lib/auth/origin";
import { FormState } from "../formState";

export const resendVerification = async (): Promise<FormState> => {
  const pending = await getPendingSignup();
  if (!pending) {
    return { formError: "Start again from Create account.", at: Date.now() };
  }

  const waiting = cooldownFrom(pending.sentAt);
  if (waiting > 0) return { cooldownSeconds: waiting, at: Date.now() };

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: pending.email,
    options: { emailRedirectTo: await getAuthConfirmUrl() },
  });

  if (error && (error.status === 429 || error.code?.startsWith("over_"))) {
    return {
      formError:
        "We’ve sent a lot of emails just now. Wait a few minutes, then try again.",
      cooldownSeconds: RESEND_COOLDOWN_SECONDS,
      at: Date.now(),
    };
  }
  if (error) console.error("resend signup failed", error.code, error.message);

  await setPendingSignup({ ...pending, sentAt: Date.now() });
  return {
    success: "Sent again. It can take a minute, so check your spam folder too.",
    cooldownSeconds: RESEND_COOLDOWN_SECONDS,
    at: Date.now(),
  };
};
