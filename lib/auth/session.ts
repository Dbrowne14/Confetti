import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Verified user ID from the session's JWT, or null when signed out.
export const getSessionUserId = async (): Promise<string | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  return data.claims.sub;
};

// For the logged-out screens (log in, sign up, forgot password).
export const redirectIfSignedIn = async () => {
  if (await getSessionUserId()) redirect("/");
};
