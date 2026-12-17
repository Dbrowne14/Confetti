import { type NextRequest } from "next/server";
import { redirect } from "next/navigation";
import {
  getEmailLinkOutcome,
  isRecoveryLink,
  parseEmailLink,
  type EmailLinkOutcome,
} from "@confetti/core/emailLinks";
import { createClient } from "@/lib/supabase/server";
import {
  clearAuthFlowCookies,
  clearPendingSignup,
  setRecoveryFlag,
} from "@/lib/auth/flowCookies";

// Shared by /auth/confirm (emails asked for on the website) and /auth/open
// (emails asked for in the app, which open the app on an iPhone that has it).
// Exchanges the one-time token hash for a session on the server. The
// destination comes from the link type, never from a query parameter, so the
// routes can't be used as an open redirect.

const destinations: Record<EmailLinkOutcome, string> = {
  verified: "/verified",
  "choose-password": "/reset",
  "signed-in": "/",
  "reset-expired": "/reset/expired",
  "link-invalid": "/login?notice=link-invalid",
};

export async function handleEmailLink(request: NextRequest): Promise<never> {
  const { searchParams } = request.nextUrl;
  const link = parseEmailLink(searchParams);

  let verified = false;
  if (link) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      type: link.type,
      token_hash: link.tokenHash,
    });
    verified = !error;
    if (error) console.error("verifyOtp failed", link.type, error.code);
  }

  const outcome = getEmailLinkOutcome(link?.type ?? null, verified, isRecoveryLink(searchParams));
  if (outcome === "choose-password") await setRecoveryFlag();
  if (outcome === "signed-in") await clearAuthFlowCookies();
  if (outcome === "verified") await clearPendingSignup();
  redirect(destinations[outcome]);
}
