import "server-only";
import { cookies } from "next/headers";

// Short-lived, httpOnly cookies that carry state between auth screens without
// putting the email address in the URL.

const SIGNUP_COOKIE = "confetti_pending_signup";
const RESET_COOKIE = "confetti_pending_reset";
// Set when a password-recovery link signs the user in. While present, the
// proxy keeps the user on /reset so the reset can't be skipped by accident.
export const RECOVERY_COOKIE = "confetti_recovery";

const ONE_HOUR = 60 * 60;

const baseOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: ONE_HOUR,
};

export type PendingSignup = {
  email: string;
  name: string;
  sentAt: number | null;
  // The ID from Supabase's sign-up reply. For an address that already has a
  // verified account it's a made-up ID, indistinguishable from a real one, so
  // the cookie doesn't reveal whether an account exists.
  userId?: string;
};
export type PendingReset = { email: string; sentAt: number | null };

const read = async <T>(name: string): Promise<T | null> => {
  const value = (await cookies()).get(name)?.value;
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
};

const write = async (name: string, value: unknown) => {
  (await cookies()).set(name, JSON.stringify(value), baseOptions);
};

export const getPendingSignup = async () => {
  const value = await read<PendingSignup>(SIGNUP_COOKIE);
  return typeof value?.email === "string" ? value : null;
};
export const setPendingSignup = (value: PendingSignup) =>
  write(SIGNUP_COOKIE, value);

export const getPendingReset = async () => {
  const value = await read<PendingReset>(RESET_COOKIE);
  return typeof value?.email === "string" ? value : null;
};
export const setPendingReset = (value: PendingReset) =>
  write(RESET_COOKIE, value);

export const setRecoveryFlag = async () => {
  (await cookies()).set(RECOVERY_COOKIE, "1", baseOptions);
};

export const clearAuthFlowCookies = async () => {
  const store = await cookies();
  for (const name of [SIGNUP_COOKIE, RESET_COOKIE, RECOVERY_COOKIE]) {
    store.delete(name);
  }
};

export const clearRecoveryFlag = async () => {
  (await cookies()).delete(RECOVERY_COOKIE);
};

export { RESEND_COOLDOWN_SECONDS } from "@confetti/core/validation/auth";
import { RESEND_COOLDOWN_SECONDS } from "@confetti/core/validation/auth";

// Seconds left before another email can be sent (matches Supabase's default
// 60-second per-user limit on signup and recovery emails).
export const cooldownFrom = (sentAt: number | null) =>
  sentAt === null
    ? 0
    : Math.max(
        0,
        Math.ceil(RESEND_COOLDOWN_SECONDS - (Date.now() - sentAt) / 1000),
      );

export const clearPendingSignup = async () => {
  (await cookies()).delete(SIGNUP_COOKIE);
};

export const hasRecoveryFlag = async () =>
  (await cookies()).get(RECOVERY_COOKIE)?.value === "1";
