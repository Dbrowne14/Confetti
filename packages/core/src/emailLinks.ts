// Links in Confetti's auth emails: `<redirect>?token_hash=…&type=…` (templates
// in docs/auth-setup.md). The web handles them at /auth/confirm (emails asked
// for on the website) and /auth/open (emails asked for in the app). On an
// iPhone with the app installed, /auth/open opens the app instead (universal
// links); the app applies the same rules.

/** Path of email links requested from the app; the only path the iOS app claims. */
export const APP_EMAIL_LINK_PATH = "/auth/open";

export const EMAIL_LINK_TYPES = ["signup", "email", "recovery", "magiclink"] as const;
export type EmailLinkType = (typeof EMAIL_LINK_TYPES)[number];

export type EmailLink = { tokenHash: string; type: EmailLinkType };

/** What happens after a link is checked. Decided by its type, never by a URL in the link. */
export type EmailLinkOutcome =
  | "verified" //          signup / email: address confirmed
  | "choose-password" //   recovery: signed in to choose a new password
  | "signed-in" //         magiclink ("you already have an account" email)
  | "reset-expired" //     a recovery link that failed
  | "link-invalid"; //     any other link that failed or was malformed

type SearchParamsLike = { get(name: string): string | null };

const isEmailLinkType = (value: string | null): value is EmailLinkType =>
  EMAIL_LINK_TYPES.some((type) => type === value);

/** The link's token and type, or null when either is missing or the type isn't one we send. */
export const parseEmailLink = (params: SearchParamsLike): EmailLink | null => {
  const tokenHash = params.get("token_hash");
  const type = params.get("type");
  return tokenHash && isEmailLinkType(type) ? { tokenHash, type } : null;
};

/** True when a link that failed to parse or verify was meant as a password reset. */
export const isRecoveryLink = (params: SearchParamsLike) => params.get("type") === "recovery";

export const getEmailLinkOutcome = (
  type: EmailLinkType | null,
  verified: boolean,
  wasRecovery = type === "recovery",
): EmailLinkOutcome => {
  if (!verified || !type) return wasRecovery ? "reset-expired" : "link-invalid";
  if (type === "recovery") return "choose-password";
  if (type === "magiclink") return "signed-in";
  return "verified";
};
