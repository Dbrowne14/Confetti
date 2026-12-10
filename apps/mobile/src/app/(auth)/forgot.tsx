import { useState } from "react";
import { router } from "expo-router";
import { getCooldownRemaining } from "@confetti/core/account";
import { normaliseEmail, RESEND_COOLDOWN_SECONDS, validateEmail } from "@confetti/core/validation/auth";
import { useAuth } from "@/auth/AuthProvider";
import { sendResetEmail } from "@/auth/resetEmail";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { Banner } from "@/components/auth/Banner";
import { TextLink } from "@/components/auth/TextLink";
import { Button } from "@/components/ui/Button";
import { Screen } from "@/components/ui/Screen";
import { TextField } from "@/components/ui/TextField";

export default function ForgotPasswordScreen() {
  const { pendingReset, setPendingReset } = useAuth();
  const [email, setEmail] = useState(pendingReset?.email ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const send = async () => {
    const address = normaliseEmail(email);
    const emailError = validateEmail(address);
    if (emailError) {
      setError(emailError);
      return;
    }
    const recent =
      pendingReset?.email === address &&
      getCooldownRemaining(pendingReset.sentAt, Date.now(), RESEND_COOLDOWN_SECONDS) > 0;
    if (!recent) {
      setBusy(true);
      const offline = await sendResetEmail(address);
      setBusy(false);
      if (offline) {
        setError(offline);
        return;
      }
      setPendingReset({ email: address, sentAt: Date.now() });
    }
    setError(null);
    router.push("/reset-code");
  };

  return (
    <Screen variant="stack" keyboard>
      <AuthHeader
        title="Reset your password"
        subtitle="Enter the email you signed up with and we’ll send you a code to choose a new password."
      />
      {error ? <Banner tone="error" message={error} /> : null}
      <TextField
        label="Email"
        showLabel
        placeholder="name@example.com"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          setError(null);
        }}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="username"
        returnKeyType="send"
        onSubmitEditing={send}
        autoFocus
      />
      <Button label="Send code" onPress={send} loading={busy} />
      <TextLink prompt="Remembered it?" label="Back to log in" onPress={() => router.dismissTo("/login")} />
    </Screen>
  );
}
