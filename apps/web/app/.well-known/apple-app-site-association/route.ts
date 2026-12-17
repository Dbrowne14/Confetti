import { APP_EMAIL_LINK_PATH } from "@confetti/core/emailLinks";

// Apple's association file: lets the iOS app open links to
// nevermissaday.app/auth/open (universal links). Apple fetches it through its
// own CDN, which caches it, so changes take a while to reach phones. Team ID
// and bundle identifier are public. The proxy skips /.well-known.
const APP_ID = "4A625Y7ZXN.app.nevermissaday.confetti";

export const dynamic = "force-static";

export function GET() {
  return Response.json({
    applinks: {
      details: [
        {
          appIDs: [APP_ID],
          components: [{ "/": APP_EMAIL_LINK_PATH, comment: "Email links asked for in the app" }],
        },
      ],
    },
  });
}
