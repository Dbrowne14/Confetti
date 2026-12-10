import { useState } from "react";
import { Linking, Platform } from "react-native";
import { router } from "expo-router";
import { formatCooldown } from "@confetti/core/account";
import { normaliseOtpCode, validateOtpCode } from "@confetti/core/validation/auth";
import { useAuth } from "@/auth/AuthProvider";
import { describeAuthError, isCodeRejected } from "@/auth/authErrors";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { Banner } from "@/components/auth/Banner";
import { CodeField } from "@/components/auth/CodeField";
import { TextLink } from "@/components/auth/TextLink";
import { useCooldown } from "@/components/auth/useCooldown";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { authEmailRedirect, supabase } from "@/lib/supabase";

const SENT_AGAIN = "Sent again. It can take a minute, so check your spam folder too.";
const WRONG_CODE = "That code is wrong or has expired. Check the latest email, or send a new one.";

// "Check your inbox" after sign-up (or logging in before verifying). The
// email's code confirms the address and signs the user in; its link still
// works in a browser.
export default function VerifyScreen() {
  const { pendingSignup, setPendingSignup } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const cooldown = useCooldown(pendingSignup?.sentAt ?? null);

  if (!pendingSignup) {
    return (
      <Screen variant="stack">
        <EmptyState
          title="Start again"
          message="Create your account or log in to get a new code."
          action={<Button label="Back to log in" onPress={() => router.dismissTo("/login")} />}
        />
      </Screen>
    );
  }
  const { email } = pendingSignup;

  const verify = async () => {
    const codeError = validateOtpCode(code);
    if (codeError) {
      setError(codeError);
      return;
    }
    setBusy(true);
    setError(null);
    setSuccess(null);
    // "email" covers both the sign-up confirmation and the log-in code sent
    // to an existing account, matching the links' type=email.
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: normaliseOtpCode(code),
      type: "email",
    });
    setBusy(false);
    if (!verifyError) {
      // The new session switches the app to the Calendar.
      setPendingSignup(null);
      return;
    }
    setError(
      isCodeRejected(verifyError)
        ? WRONG_CODE
        : describeAuthError("verifyOtp", verifyError, "We couldn’t check that code just now. Please try again."),
    );
  };

  const resend = async () => {
    if (cooldown > 0) return;
    setSending(true);
    setError(null);
    setSuccess(null);
    // Send whichever email the original sign-up sent; the reply is the same.
    const { error: sendError } = pendingSignup.existingAccount
      ? await supabase.auth.signInWithOtp({
          email,
          options: { shouldCreateUser: false, emailRedirectTo: authEmailRedirect },
        })
      : await supabase.auth.resend({
          type: "signup",
          email,
          options: { emailRedirectTo: authEmailRedirect },
        });
    setSending(false);
    setPendingSignup({ ...pendingSignup, sentAt: Date.now() });
    if (sendError && (sendError.status === 429 || sendError.code?.startsWith("over_") || sendError.status === 0)) {
      setError(describeAuthError("resend", sendError, SENT_AGAIN, { emails: true }));
      return;
    }
    setSuccess(SENT_AGAIN);
  };

  return (
    <Screen variant="stack" keyboard>
      <AuthHeader
        title="Check your inbox"
        subtitle={`We’ve sent an email to ${email}. Enter the code from it to confirm your address.`}
      />
      {error ? <Banner tone="error" message={error} /> : null}
      {success ? <Banner tone="success" message={success} /> : null}
      <CodeField
        value={code}
        onChangeText={(text) => {
          setCode(text);
          setError(null);
        }}
        returnKeyType="go"
        onSubmitEditing={verify}
        autoFocus
      />
      <Button label="Confirm" onPress={verify} loading={busy} />
      <Button
        variant="secondary"
        label={cooldown > 0 ? `Resend email in ${formatCooldown(cooldown)}` : "Resend email"}
        onPress={resend}
        disabled={cooldown > 0}
        loading={sending}
      />
      {Platform.OS === "ios" ? (
        <TextLink label="Open Mail" onPress={() => Linking.openURL("message://").catch(() => undefined)} />
      ) : null}
      <TextLink
        prompt="Wrong address?"
        label="Change email"
        onPress={() => (router.canGoBack() ? router.back() : router.replace("/signup"))}
      />
    </Screen>
  );
}
