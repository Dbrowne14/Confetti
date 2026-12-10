import "server-only";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAuthConfirmUrl } from "./origin";
import { type AccountLookup, isUuid } from "./resendChoice";

type ServerClient = Awaited<ReturnType<typeof createClient>>;

// Sends the "You already have a Confetti account" email to an address that
// tried to sign up again. It uses Supabase's Magic Link email (template in
// docs/auth-setup.md), so its link logs the owner in. Only call this for
// addresses with a verified account: for an unverified one Supabase would
// restart its sign-up instead.
export const sendExistingAccountEmail = async (
  supabase: ServerClient,
  email: string,
) => {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: false,
      emailRedirectTo: await getAuthConfirmUrl(),
    },
  });
  if (error) {
    console.error("existing-account email failed", error.code, error.message);
  }
  return error;
};

// Looks up the user ID saved on "Check your inbox". Needs the secret key; if
// it isn't configured, Resend falls back to the verification email.
export const lookUpPendingAccount = async (
  userId: string | undefined,
): Promise<AccountLookup> => {
  if (!isUuid(userId)) return { status: "unknown" };
  try {
    const { data, error } =
      await createAdminClient().auth.admin.getUserById(userId);
    if (error) {
      return error.status === 404 || error.code === "user_not_found"
        ? { status: "not_found" }
        : { status: "unknown" };
    }
    return {
      status: "found",
      email: data.user.email ?? "",
      confirmed: Boolean(data.user.email_confirmed_at),
    };
  } catch {
    return { status: "unknown" };
  }
};
