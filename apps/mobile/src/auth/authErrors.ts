import type { AuthError } from "@supabase/supabase-js";

// User-facing messages for Supabase Auth errors, matching the web app's
// Server Actions. Raw messages are logged in development, never shown.

const isOffline = (error: AuthError) => error.status === 0 || error.name === "AuthRetryableFetchError";
const isRateLimited = (error: AuthError) =>
  error.status === 429 || Boolean(error.code?.startsWith("over_"));

export const OFFLINE = "Can’t reach Confetti. Check your internet connection and try again.";
export const TOO_MANY_ATTEMPTS = "Too many attempts. Wait a minute, then try again.";
export const TOO_MANY_EMAILS = "We’ve sent a lot of emails just now. Wait a few minutes, then try again.";
export const WEAK_PASSWORD = "Choose a stronger password: at least 8 characters and a number.";
export const SESSION_ENDED = "Your session has ended. Log in again.";

const log = (context: string, error: AuthError) => {
  if (__DEV__) console.warn(`${context} failed`, error.code, error.message);
};

// Common cases first; `fallback` for anything unexpected.
export const describeAuthError = (
  context: string,
  error: AuthError,
  fallback: string,
  { emails = false }: { emails?: boolean } = {},
) => {
  if (isOffline(error)) return OFFLINE;
  if (isRateLimited(error)) return emails ? TOO_MANY_EMAILS : TOO_MANY_ATTEMPTS;
  if (error.code === "weak_password") return WEAK_PASSWORD;
  log(context, error);
  return fallback;
};

export const isCodeRejected = (error: AuthError) =>
  error.code === "otp_expired" || error.status === 403 || error.status === 400;
