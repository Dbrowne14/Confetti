import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import * as SecureStore from "expo-secure-store";
import type { Session } from "@supabase/supabase-js";
import { DEFAULT_TIME_ZONE } from "@confetti/core/timeZones";
import { toOwnBirthday, type OwnBirthday } from "@confetti/core/ownBirthday";
import { supabase } from "@/lib/supabase";

// Signed-in state for the whole app. Screens read it with useAuth(); the root
// layout uses it to decide which routes exist (Stack.Protected).

export type Profile = {
  displayName: string | null;
  timeZone: string;
  // The user's own birthday (Phase 7.9); null when not set.
  ownBirthday: OwnBirthday | null;
};

// Between "Create account" / "Forgot password" and entering the emailed code.
// Kept in memory only: if the app restarts, logging in or "Forgot password"
// picks the flow up again.
export type PendingEmail = {
  email: string;
  sentAt: number | null;
  // Sign-up only: the address already had a verified account, so the email
  // sent was "you already have an account" (a log-in code) and Resend must
  // send that again. Never shown differently on screen.
  existingAccount?: boolean;
};

type AuthContextValue = {
  ready: boolean;
  session: Session | null;
  profile: Profile | null;
  refreshProfile: () => Promise<void>;
  // A reset code signed the user in: until they choose a new password, only
  // the reset screen is available (as the web's recovery cookie).
  recovery: boolean;
  setRecovery: (value: boolean) => Promise<void>;
  pendingSignup: PendingEmail | null;
  setPendingSignup: (value: PendingEmail | null) => void;
  pendingReset: PendingEmail | null;
  setPendingReset: (value: PendingEmail | null) => void;
  // One-off message for the log-in screen (e.g. after deleting the account).
  notice: string | null;
  setNotice: (value: string | null) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const RECOVERY_KEY = "confetti.recovery";

const loadProfile = async (session: Session): Promise<Profile> => {
  const { data, error } = await supabase
    .from("profiles")
    // "*" so a profile from before the Phase 7.9 birthday columns still loads.
    .select("*")
    .eq("id", session.user.id)
    .maybeSingle();
  if (error && __DEV__) console.warn("profiles read failed", error.code, error.message);
  const metadataName = session.user.user_metadata?.display_name;
  return {
    displayName:
      data?.display_name ??
      (typeof metadataName === "string" && metadataName.trim() !== "" ? metadataName.trim() : null),
    timeZone: data?.time_zone ?? DEFAULT_TIME_ZONE,
    ownBirthday: toOwnBirthday(data),
  };
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [recovery, setRecoveryState] = useState(false);
  const [pendingSignup, setPendingSignup] = useState<PendingEmail | null>(null);
  const [pendingReset, setPendingReset] = useState<PendingEmail | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const setRecovery = useCallback(async (value: boolean) => {
    setRecoveryState(value);
    if (value) await SecureStore.setItemAsync(RECOVERY_KEY, "1");
    else await SecureStore.deleteItemAsync(RECOVERY_KEY);
  }, []);

  useEffect(() => {
    let active = true;
    // Restore the saved session (refreshing it if needed) and any unfinished
    // password reset before showing the first screen.
    (async () => {
      const [{ data }, flag] = await Promise.all([
        supabase.auth.getSession(),
        SecureStore.getItemAsync(RECOVERY_KEY).catch(() => null),
      ]);
      if (!active) return;
      setSession(data.session);
      if (flag === "1" && data.session) setRecoveryState(true);
      else if (flag === "1") await SecureStore.deleteItemAsync(RECOVERY_KEY);
      setReady(true);
    })();

    // Keep in step with sign-in, sign-out, token refresh and account changes.
    // Only set state here: calling Supabase inside this callback can deadlock.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (!next) {
        setProfile(null);
        setRecoveryState(false);
        SecureStore.deleteItemAsync(RECOVERY_KEY).catch(() => undefined);
      }
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const userId = session?.user.id;
  const refreshProfile = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) setProfile(await loadProfile(data.session));
  }, []);

  // Load the profile for whoever is signed in; ignore a slow reply that
  // arrives after the user has changed.
  useEffect(() => {
    if (!userId) return;
    let current = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session || data.session.user.id !== userId) return;
      const loaded = await loadProfile(data.session);
      if (current) setProfile(loaded);
    });
    return () => {
      current = false;
    };
  }, [userId]);

  const value = useMemo<AuthContextValue>(
    () => ({
      ready,
      session,
      profile,
      refreshProfile,
      recovery,
      setRecovery,
      pendingSignup,
      setPendingSignup,
      pendingReset,
      setPendingReset,
      notice,
      setNotice,
    }),
    [ready, session, profile, refreshProfile, recovery, setRecovery, pendingSignup, pendingReset, notice],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
};

export const useAuth = () => {
  const value = use(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
};
