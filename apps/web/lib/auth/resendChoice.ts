// Which email "Resend email" on "Check your inbox" should send. Pure, so it
// can be unit tested; the lookup itself is in lib/auth/existingAccount.ts.

export type AccountLookup =
  // No user ID was saved (the flow started from Log in with an unverified
  // account), or the lookup couldn't run.
  | { status: "unknown" }
  // The saved ID doesn't exist. Supabase gives an existing, verified address a
  // made-up user ID on sign-up, so the address already has an account.
  | { status: "not_found" }
  | { status: "found"; email: string; confirmed: boolean };

export type ResendEmail = "verification" | "existing-account";

export const chooseResendEmail = (
  lookup: AccountLookup,
  pendingEmail: string,
): ResendEmail => {
  if (lookup.status === "not_found") return "existing-account";
  if (
    lookup.status === "found" &&
    lookup.confirmed &&
    lookup.email.toLowerCase() === pendingEmail.toLowerCase()
  ) {
    // Verified since (e.g. on another device): a login link is what helps.
    return "existing-account";
  }
  // Unverified, mismatched or unknown: the verification email is the safe
  // default. Supabase sends nothing for verified addresses on this path.
  return "verification";
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: unknown): value is string =>
  typeof value === "string" && UUID.test(value);
