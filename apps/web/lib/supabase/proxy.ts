import { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@confetti/core/database";

// Kept in sync with RECOVERY_COOKIE in lib/auth/flowCookies.ts (that file is
// server-only and uses next/headers, so it isn't imported here).
const RECOVERY_COOKIE = "confetti_recovery";

// Paths a user can reach while a password-recovery session is pending.
const recoveryPaths = ["/reset", "/auth/confirm", "/auth/open"];

export async function updateSession(request: NextRequest) {
  // 1. Create the response
  let supabaseResponse = NextResponse.next({
    request,
  });
  let cacheHeaders: Record<string, string> = {};

  // 2. Create Supabase client
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        // 3. Supabase can READ the cookies that came from the browser
        getAll() {
          return request.cookies.getAll();
        },

        // 4. If Supabase refreshes the session,
        //    it gives the new cookies to this function
        setAll(cookiesToSet, headers) {
          // Update the request's copy of the cookies
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );

          // Recreate the response using the now-updated request
          supabaseResponse = NextResponse.next({
            request,
          });

          // Put the refreshed cookies onto the outgoing response
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );

          // Responses that set auth cookies must not be cached by a CDN,
          // or one user's session could be served to another.
          cacheHeaders = headers;
          Object.entries(headers).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value),
          );
        },
      },
    },
  );

  // 5. Check the user's authentication
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims?.sub);

  // 6. A recovery link signs the user in. Until they choose a new password,
  //    keep them on the reset screen so the app can't be entered by accident.
  if (request.cookies.has(RECOVERY_COOKIE)) {
    const { pathname } = request.nextUrl;
    const allowed = recoveryPaths.some(
      (path) => pathname === path || pathname.startsWith(`${path}/`),
    );
    if (!isSignedIn) {
      // The recovery session has gone (expired or signed out): drop the flag.
      supabaseResponse.cookies.delete(RECOVERY_COOKIE);
    } else if (!allowed) {
      const redirect = NextResponse.redirect(new URL("/reset", request.url));
      supabaseResponse.cookies
        .getAll()
        .forEach((cookie) => redirect.cookies.set(cookie));
      Object.entries(cacheHeaders).forEach(([key, value]) =>
        redirect.headers.set(key, value),
      );
      return redirect;
    }
  }

  // 7. Return the response, including any refreshed cookies
  return supabaseResponse;
}
