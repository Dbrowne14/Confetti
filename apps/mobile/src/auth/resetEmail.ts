import { authEmailRedirect, supabase } from "@/lib/supabase";
import { OFFLINE } from "./authErrors";

// Sends the reset email (with a code) unless one went to this address in the
// last minute. Unknown addresses look exactly like known ones, so the screen
// never reveals whether an account exists.
export const sendResetEmail = async (email: string) => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: authEmailRedirect,
  });
  if (error && __DEV__) console.warn("resetPasswordForEmail failed", error.code, error.status);
  return error?.status === 0 || error?.name === "AuthRetryableFetchError" ? OFFLINE : null;
};
