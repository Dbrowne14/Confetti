import { useState } from "react";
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
import { supabase } from "@/lib/supabase";
import { sendResetEmail } from "@/auth/resetEmail";

const SENT_AGAIN = "Sent again. It can take a minute, so check your spam folder too.";

export default function ResetCodeScreen() {
  const { pendingReset, setPendingReset, setRecovery } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const cooldown = useCooldown(pendingReset?.sentAt ?? null);

  if (!pendingReset) {
    return (
      <Screen variant="stack">
        <EmptyState
          title="Start again"
          message="Enter your email to get a new code."
          action={<Button label="Reset your password" onPress={() => router.replace("/forgot")} />}
        />
      </Screen>
    );
  }
  const { email } = pendingReset;

  const verify = async () => {
    const codeError = validateOtpCode(code);
    if (codeError) {
      setError(codeError);
      return;
    }
    setBusy(true);
    setError(null);
    setSuccess(null);
    // Mark the reset as in progress before the session arrives, so the app
    // goes straight to "Choose a new password" and never shows the Calendar.
    await setRecovery(true);
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: normaliseOtpCode(code),
      type: "recovery",
    });
    setBusy(false);
    if (!verifyError) {
      setPendingReset(null);
      return;
    }
    await setRecovery(false);
    setError(
      isCodeRejected(verifyError)
        ? "That code is wrong or has expired. Check the latest email, or send a new one."
        : describeAuthError("verifyOtp", verifyError, "We couldn’t check that code just now. Please try again."),
    );
  };

  const resend = async () => {
    if (cooldown > 0) return;
    setSending(true);
    setError(null);
    setSuccess(null);
    const offline = await sendResetEmail(email);
    setSending(false);
    if (offline) {
      setError(offline);
      return;
    }
    setPendingReset({ email, sentAt: Date.now() });
    setSuccess(SENT_AGAIN);
  };

  return (
    <Screen variant="stack" keyboard>
      <AuthHeader
        title="Check your inbox"
        subtitle={`If ${email} has a Confetti account, we’ve sent it a code. Enter it to choose a new password.`}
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
      <Button label="Continue" onPress={verify} loading={busy} />
      <Button
        variant="secondary"
        label={cooldown > 0 ? `Resend code in ${formatCooldown(cooldown)}` : "Resend code"}
        onPress={resend}
        disabled={cooldown > 0}
        loading={sending}
      />
      <TextLink prompt="Remembered it?" label="Back to log in" onPress={() => router.dismissTo("/login")} />
    </Screen>
  );
}
