import { useRef, useState } from "react";
import { Alert, type TextInputInstance } from "react-native";
import { validateNewPassword, validatePasswordConfirmation } from "@confetti/core/validation/auth";
import { useAuth } from "@/auth/AuthProvider";
import { describeAuthError, SESSION_ENDED } from "@/auth/authErrors";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { Banner } from "@/components/auth/Banner";
import { PasswordField } from "@/components/auth/PasswordField";
import { PasswordRules } from "@/components/auth/PasswordRules";
import { TextLink } from "@/components/auth/TextLink";
import { Button } from "@/components/ui/Button";
import { Screen } from "@/components/ui/Screen";
import { supabase } from "@/lib/supabase";

// Reached only from a reset code (the session is a recovery session). Until a
// new password is saved, this is the only screen available.
export default function ResetPasswordScreen() {
  const { setRecovery } = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const confirmRef = useRef<TextInputInstance>(null);

  const save = async () => {
    const passwordError = validateNewPassword(password);
    const confirmError = validatePasswordConfirmation(password, confirm);
    setErrors({ password: passwordError ?? undefined, confirm: confirmError ?? undefined });
    setFormError(null);
    if (passwordError || confirmError) return;

    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setBusy(false);
      if (error.code === "same_password") {
        setErrors({ password: "That’s your current password. Choose a new one." });
      } else if (error.code === "session_not_found" || error.code === "session_expired") {
        setFormError(SESSION_ENDED);
        await supabase.auth.signOut({ scope: "local" });
      } else {
        setFormError(
          describeAuthError("updateUser", error, "We couldn’t update your password just now. Please try again."),
        );
      }
      return;
    }

    // Keep this device signed in and revoke every other session.
    const { error: othersError } = await supabase.auth.signOut({ scope: "others" });
    if (othersError && __DEV__) console.warn("signOut others failed", othersError.code);
    await setRecovery(false);
    setBusy(false);
    Alert.alert(
      "Password updated",
      "You’re logged in on this device. For safety, we’ve logged you out everywhere else.",
    );
  };

  return (
    <Screen variant="full" keyboard>
      <AuthHeader title="Choose a new password" subtitle="Make it something you haven’t used here before." />
      {formError ? <Banner tone="error" message={formError} /> : null}
      <PasswordField
        purpose="new"
        label="New password"
        showLabel
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => confirmRef.current?.focus()}
        autoFocus
      />
      <PasswordRules password={password} />
      <PasswordField
        ref={confirmRef}
        purpose="new"
        label="Confirm new password"
        showLabel
        value={confirm}
        onChangeText={setConfirm}
        error={errors.confirm}
        returnKeyType="go"
        onSubmitEditing={save}
      />
      <Button label="Update password" onPress={save} loading={busy} />
      <TextLink
        label="Cancel and log out"
        onPress={() => supabase.auth.signOut({ scope: "local" })}
      />
    </Screen>
  );
}
