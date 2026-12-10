import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@confetti/core/database";

// Privileged client for operations that need the secret key (deleting an auth
// user). `server-only` makes the build fail if a client component imports
// this file, and the key has no NEXT_PUBLIC_ prefix, so it is never bundled
// for the browser. Never pass a client-supplied user ID to this client.
export const createAdminClient = () => {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("SUPABASE_SECRET_KEY is not configured");
  }
  return createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
};

// A throwaway client used only to check a password. It keeps nothing in
// cookies, so the signed-in user's own session is untouched.
export const createStatelessClient = () =>
  createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
