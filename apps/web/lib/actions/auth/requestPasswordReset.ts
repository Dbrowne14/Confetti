"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { readString } from "@/lib/actions/formData";
import { normaliseEmail, validateEmail } from "@confetti/core/validation/auth";
import {
  cooldownFrom,
  getPendingReset,
  RESEND_COOLDOWN_SECONDS,
  setPendingReset,
} from "@/lib/auth/flowCookies";
import { getAuthConfirmUrl } from "@/lib/auth/origin";
import { FormState } from "../formState";

// Sends the email unless one went to this address in the last 60 seconds.
// Every outcome (unknown address, Supabase error) looks identical to the user,
// so the response never reveals whether an account exists.
const sendResetEmail = async (email: string) => {
  const pending = await getPendingReset();
  if (pending?.email === email && cooldownFrom(pending.sentAt) > 0) return;

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: await getAuthConfirmUrl(),
  });
  if (error) console.error("resetPasswordForEmail failed", error.code, error.status);

  await setPendingReset({ email, sentAt: Date.now() });
};

export const requestPasswordReset = async (
  _previous: FormState<"email">,
  formData: FormData,
): Promise<FormState<"email">> => {
  const email = normaliseEmail(readString(formData, "email"));
  const emailError = validateEmail(email);
  if (emailError) return { fieldErrors: { email: emailError }, at: Date.now() };

  await sendResetEmail(email);
  redirect("/forgot/sent");
};

// "Resend link" on the sent screen and "Send a new link" on the expired screen.
export const resendPasswordReset = async (): Promise<FormState> => {
  const pending = await getPendingReset();
  if (!pending) redirect("/forgot");

  const waiting = cooldownFrom(pending.sentAt);
  if (waiting > 0) return { cooldownSeconds: waiting, at: Date.now() };

  await sendResetEmail(pending.email);
  return {
    success: "Sent again. It can take a minute, so check your spam folder too.",
    cooldownSeconds: RESEND_COOLDOWN_SECONDS,
    at: Date.now(),
  };
};

export const sendNewResetLink = async () => {
  const pending = await getPendingReset();
  if (!pending) redirect("/forgot");
  await sendResetEmail(pending.email);
  redirect("/forgot/sent");
};
