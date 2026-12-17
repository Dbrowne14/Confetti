import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import {
  getEmailLinkOutcome,
  parseEmailLink,
  type EmailLinkOutcome,
} from "@confetti/core/emailLinks";
import { useAuth } from "@/auth/AuthProvider";
import { AppText } from "@/components/ui/AppText";
import { supabase } from "@/lib/supabase";
import { colours, space } from "@/theme";

// An email link opened the app: https://nevermissaday.app/auth/open?token_hash=…&type=…
// (universal links; the web's /auth/open handles the same link when the app
// isn't installed). Uses the shared rules in @confetti/core/emailLinks, and
// goes where the emailed code would have taken the user.

const NOTICES: Partial<Record<EmailLinkOutcome, string>> = {
  "reset-expired": "That reset link has expired or was already used. Use “Forgot password?” to get a new one.",
  "link-invalid": "That link has expired or was already used. Log in, or ask for a new email.",
};

export default function OpenEmailLink() {
  const params = useLocalSearchParams<{ token_hash?: string; type?: string }>();
  const { session, recovery, setRecovery, setPendingSignup, setPendingReset, setNotice } = useAuth();
  const [outcome, setOutcome] = useState<EmailLinkOutcome | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const search = { get: (name: string) => (name === "token_hash" ? params.token_hash : params.type) ?? null };
    const link = parseEmailLink(search);
    const wasRecovery = params.type === "recovery";

    (async () => {
      let verified = false;
      if (link) {
        // As with the reset code: mark the reset before the session arrives,
        // so the app goes straight to "Choose a new password".
        if (link.type === "recovery") await setRecovery(true);
        const { error } = await supabase.auth.verifyOtp({ type: link.type, token_hash: link.tokenHash });
        verified = !error;
        if (error && __DEV__) console.warn("verifyOtp failed", link.type, error.code);
      }
      const result = getEmailLinkOutcome(link?.type ?? null, verified, wasRecovery);
      if (result === "verified" || result === "signed-in") setPendingSignup(null);
      if (result === "choose-password") setPendingReset(null);
      if (result === "reset-expired" && link?.type === "recovery") await setRecovery(false);
      const notice = NOTICES[result];
      if (notice) setNotice(notice);
      setOutcome(result);
    })();
  }, [params.token_hash, params.type, setRecovery, setPendingSignup, setPendingReset, setNotice]);

  // Navigate once the signed-in state has caught up, so the root layout's
  // guards don't bounce the user to the log-in screen on the way.
  useEffect(() => {
    if (!outcome) return;
    if (outcome === "choose-password") {
      if (session && recovery) router.replace("/reset-password");
    } else if (outcome === "verified" || outcome === "signed-in") {
      if (session) router.replace("/");
    } else {
      router.replace(session ? "/" : "/login");
    }
  }, [outcome, session, recovery]);

  return (
    <View style={styles.screen}>
      <ActivityIndicator color={colours.muted} />
      <AppText tone="muted">Opening your link…</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: space.md,
    backgroundColor: colours.bg,
  },
});
