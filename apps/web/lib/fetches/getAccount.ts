import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "../supabase/server";
import { DEFAULT_TIME_ZONE } from "@confetti/core/timeZones";
import { toOwnBirthday } from "@confetti/core/ownBirthday";
import type { Database } from "@confetti/core/database";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

// Reads the signed-in user's profile row (RLS limits it to their own).
// Before the profiles migration is applied the table doesn't exist; fall back
// to the signup metadata so the app keeps working, and report it. select("*")
// so a profile from before the Phase 7.9 birthday columns still loads (the
// birthday then reads as not set).
const getProfile = async (
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  metadataName: unknown,
) => {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle<ProfileRow>();

  if (error) console.error("profiles read failed", error.code, error.message);
  return {
    displayName:
      data?.display_name ??
      (typeof metadataName === "string" && metadataName.trim() !== ""
        ? metadataName.trim()
        : null),
    timeZone: data?.time_zone ?? DEFAULT_TIME_ZONE,
    ownBirthday: toOwnBirthday(data),
    profileAvailable: !error,
  };
};

// Header avatar and app shell: name, email and saved time zone.
export const getAccountSummary = async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect("/login");

  const profile = await getProfile(
    supabase,
    claims.sub,
    claims.user_metadata?.display_name,
  );
  return {
    email: typeof claims.email === "string" ? claims.email : "",
    displayName: profile.displayName,
    timeZone: profile.timeZone,
    ownBirthday: profile.ownBirthday,
  };
};

// Account screen: fresh user record (verification status) plus the counts
// shown before deleting the account.
export const getAccountDetails = async () => {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  const user = userData?.user;
  if (userError || !user) redirect("/login");

  const [profile, people, circles] = await Promise.all([
    getProfile(supabase, user.id, user.user_metadata?.display_name),
    supabase
      .from("people")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase
      .from("circles")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
  ]);

  return {
    email: user.email ?? "",
    emailVerified: Boolean(user.email_confirmed_at),
    ...profile,
    birthdayCount: people.count ?? 0,
    circleCount: circles.count ?? 0,
  };
};

export type AccountDetails = Awaited<ReturnType<typeof getAccountDetails>>;
