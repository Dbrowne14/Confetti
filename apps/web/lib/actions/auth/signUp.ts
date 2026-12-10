"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { readString } from "@/lib/actions/formData";
import { normaliseEmail, validateEmail, validateName, validateNewPassword } from "@confetti/core/validation/auth";
import { DEFAULT_TIME_ZONE, isValidTimeZone } from "@confetti/core/timeZones";
import { setPendingSignup } from "@/lib/auth/flowCookies";
import { getAuthConfirmUrl } from "@/lib/auth/origin";
import { sendExistingAccountEmail } from "@/lib/auth/existingAccount";
import { FormState } from "../formState";

export type SignUpField = "name" | "email" | "password";

export const signUp = async (
  _previous: FormState<SignUpField>,
  formData: FormData,
): Promise<FormState<SignUpField>> => {
  const name = readString(formData, "name").trim();
  const email = normaliseEmail(readString(formData, "email"));
  const password = readString(formData, "password");
  const requestedZone = readString(formData, "timeZone");
  const timeZone = isValidTimeZone(requestedZone)
    ? requestedZone
    : DEFAULT_TIME_ZONE;

  const fieldErrors: FormState<SignUpField>["fieldErrors"] = {};
  const nameError = validateName(name);
  const emailError = validateEmail(email);
  const passwordError = validateNewPassword(password);
  if (nameError) fieldErrors.name = nameError;
  if (emailError) fieldErrors.email = emailError;
  if (passwordError) fieldErrors.password = passwordError;
  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors, at: Date.now() };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: await getAuthConfirmUrl(),
      // Seeds public.profiles via the on_auth_user_created trigger. Display
      // data only: never used for authorisation.
      data: { display_name: name, time_zone: timeZone },
    },
  });

  if (error) {
    if (error.code === "weak_password") {
      return {
        fieldErrors: {
          password: "Choose a stronger password: at least 8 characters and a number.",
        },
        at: Date.now(),
      };
    }
    if (error.status === 429 || error.code?.startsWith("over_")) {
      return {
        formError:
          "We’ve sent a lot of emails just now. Wait a few minutes, then try again.",
        at: Date.now(),
      };
    }
    console.error("signUp failed", error.code, error.message);
    return {
      formError: "We couldn’t create your account just now. Please try again.",
      at: Date.now(),
    };
  }

  // Only happens if "Confirm email" is turned off in Supabase. Production
  // must keep it on (see docs/auth-setup.md).
  if (data.session) redirect("/");

  // With confirmation on, Supabase answers an address that already has a
  // verified account with a made-up user that has no identities, and sends
  // nothing. Send the owner a "you already have an account" email instead, so
  // every sign-up gets an email. The next screen is the same either way, so
  // it never reveals whether an account exists. (An existing unverified
  // address gets its verification email again from Supabase itself.)
  if (data.user && data.user.identities?.length === 0) {
    await sendExistingAccountEmail(supabase, email);
  }

  await setPendingSignup({
    email,
    name,
    sentAt: Date.now(),
    userId: data.user?.id,
  });
  redirect("/signup/check-email");
};
