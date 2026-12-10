import { useRef, useState } from "react";
import { type TextInputInstance } from "react-native";
import { router } from "expo-router";
import { getDeviceTimeZone } from "@confetti/core/timeZones";
import {
  normaliseEmail,
  validateEmail,
  validateName,
  validateNewPassword,
} from "@confetti/core/validation/auth";
import { useAuth } from "@/auth/AuthProvider";
import { describeAuthError } from "@/auth/authErrors";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { Banner } from "@/components/auth/Banner";
import { PasswordField } from "@/components/auth/PasswordField";
import { PasswordRules } from "@/components/auth/PasswordRules";
import { TextLink } from "@/components/auth/TextLink";
import { Button } from "@/components/ui/Button";
import { Screen } from "@/components/ui/Screen";
import { TextField } from "@/components/ui/TextField";
import { authEmailRedirect, supabase } from "@/lib/supabase";

type Field = "name" | "email" | "password";

export default function SignUpScreen() {
  const { setPendingSignup } = useAuth();
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  const set = (field: Field) => (text: string) => {
    setValues((v) => ({ ...v, [field]: text }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const signUp = async () => {
    const name = values.name.trim();
    const email = normaliseEmail(values.email);
    const found: Partial<Record<Field, string>> = {};
    const nameError = validateName(name);
    const emailError = validateEmail(email);
    const passwordError = validateNewPassword(values.password);
    if (nameError) found.name = nameError;
    if (emailError) found.email = emailError;
    if (passwordError) found.password = passwordError;
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password: values.password,
      options: {
        emailRedirectTo: authEmailRedirect,
        // Seeds public.profiles via the on_auth_user_created trigger. Display
        // data only: never used for authorisation.
        data: { display_name: name, time_zone: getDeviceTimeZone() },
      },
    });

    if (error) {
      setBusy(false);
      if (error.code === "weak_password") {
        setErrors({ password: "Choose a stronger password: at least 8 characters and a number." });
        return;
      }
      setFormError(
        describeAuthError("signUp", error, "We couldn’t create your account just now. Please try again.", {
          emails: true,
        }),
      );
      return;
    }

    // Only when "Confirm email" is off in Supabase: the session switches the
    // app over straight away.
    if (data.session) return;

    // As on the web: for an address that already has a verified account,
    // Supabase returns a user with no identities and sends nothing. Send the
    // owner a "you already have an account" email (with a log-in code)
    // instead. The next screen is identical either way, so it never reveals
    // whether an account exists.
    const existingAccount = data.user?.identities?.length === 0;
    if (existingAccount) {
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false, emailRedirectTo: authEmailRedirect },
      });
      if (otpError && __DEV__) console.warn("existing-account email failed", otpError.code);
    }

    setBusy(false);
    setPendingSignup({ email, sentAt: Date.now(), existingAccount });
    router.push("/verify");
  };

  return (
    <Screen variant="stack" keyboard>
      <AuthHeader title="Create your account" subtitle="Keep every birthday that matters in one place." />
      {formError ? <Banner tone="error" message={formError} /> : null}
      <TextField
        label="Your name"
        showLabel
        placeholder="Your name"
        value={values.name}
        onChangeText={set("name")}
        error={errors.name}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => emailRef.current?.focus()}
      />
      <TextField
        ref={emailRef}
        label="Email"
        showLabel
        placeholder="name@example.com"
        value={values.email}
        onChangeText={set("email")}
        error={errors.email}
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
        purpose="new"
        label="Password"
        showLabel
        value={values.password}
        onChangeText={set("password")}
        error={errors.password}
        returnKeyType="go"
        onSubmitEditing={signUp}
      />
      <PasswordRules password={values.password} />
      <Button label="Create account" onPress={signUp} loading={busy} />
      <TextLink prompt="Already have an account?" label="Log in" onPress={() => router.back()} />
    </Screen>
  );
}
