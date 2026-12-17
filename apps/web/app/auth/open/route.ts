import { type NextRequest } from "next/server";
import { handleEmailLink } from "@/lib/auth/emailLinkRoute";

// Target of the links in emails asked for in the app (APP_EMAIL_LINK_PATH).
// On an iPhone with the app installed, iOS opens the app instead (see
// /.well-known/apple-app-site-association); otherwise the link is handled
// here exactly like /auth/confirm.
export async function GET(request: NextRequest) {
  return handleEmailLink(request);
}
