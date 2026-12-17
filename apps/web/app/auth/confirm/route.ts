import { type NextRequest } from "next/server";
import { handleEmailLink } from "@/lib/auth/emailLinkRoute";

// Target of the links in emails asked for on the website (templates in
// docs/auth-setup.md). Same handling as /auth/open.
export async function GET(request: NextRequest) {
  return handleEmailLink(request);
}
