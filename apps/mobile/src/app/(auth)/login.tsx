import { useEffect, useRef, useState } from "react";
import { type TextInputInstance } from "react-native";
import { router } from "expo-router";
import { normaliseEmail } from "@confetti/core/validation/auth";
import { useAuth } from "@/auth/AuthProvider";
import { describeAuthError } from "@/auth/authErrors";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { Banner } from "@/components/auth/Banner";
import { PasswordField } from "@/components/auth/PasswordField";
import { TextLink } from "@/components/auth/TextLink";
import { Button } from "@/components/ui/Button";
import { Screen } from "@/components/ui/Screen";
import { TextField } from "@/components/ui/TextField";
import { supabase } from "@/lib/supabase";

export default function LogInScreen() {
  const { notice, setNotice, setPendingSignup } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const passwordRef = useRef<TextInputInstance>(null);

  // Show a one-off notice (e.g. "account deleted") once, then forget it.
  const [shownNotice] = useState(notice);
  useEffect(() => {
    if (notice) setNotice(null);
  }, [notice, setNotice]);

  const logIn = async () => {
    const address = normaliseEmail(email);
    if (address === "" || password === "") {
      setError("Enter your email and password.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: address,
      password,
    });
    setBusy(false);
    // On success the session change swaps the screens over to the app.
    if (!authError) return;

    // Only reachable with the right password, so it reveals nothing about
    // which addresses are registered.
    if (authError.code === "email_not_confirmed") {
      setPendingSignup({ email: address, sentAt: null });
      router.push("/verify");
      return;
    }
    if (authError.code === "invalid_credentials" || authError.status === 400) {
      setError("That email and password don’t match. Try again or reset your password.");
      return;
    }
    setError(describeAuthError("logIn", authError, "We couldn’t log you in just now. Please try again."));
  };

  return (
    <Screen variant="full" keyboard>
      <AuthHeader subtitle="Welcome back. Let’s see who’s celebrating." />
      {shownNotice ? <Banner tone="success" message={shownNotice} /> : null}
      {error ? <Banner tone="error" message={error} /> : null}
      <TextField
        label="Email"
        showLabel
        placeholder="name@example.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="username"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <PasswordField
        ref={passwordRef}
        purpose="current"
        label="Password"
        showLabel
        value={password}
        onChangeText={setPassword}
        returnKeyType="go"
        onSubmitEditing={logIn}
      />
      <Button label="Log in" onPress={logIn} loading={busy} />
      <TextLink label="Forgot your password?" onPress={() => router.push("/forgot")} />
      <TextLink prompt="Don’t have an account?" label="Sign up" onPress={() => router.push("/signup")} />
    </Screen>
  );
}
