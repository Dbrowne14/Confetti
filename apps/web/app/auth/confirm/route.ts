import { type EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  clearAuthFlowCookies,
  clearPendingSignup,
  setRecoveryFlag,
} from "@/lib/auth/flowCookies";

// Target of the links in the auth emails (see the templates in
// docs/auth-setup.md). Exchanges the one-time token hash for a session on the
// server. The destination is decided here from the link type, never from a
// query parameter, so the route can't be used as an open redirect.
//   signup / email -> verification     -> "You're verified"
//   recovery       -> password reset   -> "Choose a new password"
//   magiclink      -> "You already have an account" email -> Calendar
const allowedTypes: EmailOtpType[] = ["signup", "email", "recovery", "magiclink"];

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const isRecovery = type === "recovery";

  if (tokenHash && type && allowedTypes.includes(type)) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });

    if (!error) {
      if (isRecovery) {
        await setRecoveryFlag();
        redirect("/reset");
      }
      if (type === "magiclink") {
        await clearAuthFlowCookies();
        redirect("/");
      }
      await clearPendingSignup();
      redirect("/verified");
    }
    console.error("verifyOtp failed", type, error.code);
  }

  // Expired, already used or malformed.
  redirect(isRecovery ? "/reset/expired" : "/login?notice=link-invalid");
}
