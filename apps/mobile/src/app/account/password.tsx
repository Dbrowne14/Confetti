import { useRef, useState } from "react";
import { Alert, type TextInputInstance } from "react-native";
import { router } from "expo-router";
import { validateNewPassword, validatePasswordConfirmation } from "@confetti/core/validation/auth";
import { describeAuthError } from "@/auth/authErrors";
import { Banner } from "@/components/auth/Banner";
import { PasswordField } from "@/components/auth/PasswordField";
import { PasswordRules } from "@/components/auth/PasswordRules";
import { Button } from "@/components/ui/Button";
import { Screen } from "@/components/ui/Screen";
import { supabase } from "@/lib/supabase";

type Field = "current" | "password" | "confirm";

export default function ChangePasswordScreen() {
  const [values, setValues] = useState({ current: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const newRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);

  const set = (field: Field) => (text: string) => {
    setValues((v) => ({ ...v, [field]: text }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const save = async () => {
    const found: Partial<Record<Field, string>> = {};
    if (values.current === "") found.current = "Enter your current password.";
    const passwordError = validateNewPassword(values.password, values.current);
    const confirmError = validatePasswordConfirmation(values.password, values.confirm);
    if (passwordError) found.password = passwordError;
    if (confirmError) found.confirm = confirmError;
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    // Supabase checks the current password itself.
    const { error } = await supabase.auth.updateUser({
      password: values.password,
      current_password: values.current,
    });
    if (error) {
      setBusy(false);
      const message = error.message.toLowerCase();
      if (
        error.code === "invalid_credentials" ||
        error.code === "current_password_mismatch" ||
        message.includes("current password")
      ) {
        setErrors({ current: "That’s not your current password." });
      } else if (error.code === "same_password") {
        setErrors({ password: "Choose a password that’s different from your current one." });
      } else {
        setFormError(
          describeAuthError("changePassword", error, "We couldn’t update your password just now. Please try again."),
        );
      }
      return;
    }

    // Keep this device signed in; sign out every other session.
    const { error: othersError } = await supabase.auth.signOut({ scope: "others" });
    if (othersError && __DEV__) console.warn("signOut others failed", othersError.code);
    setBusy(false);
    Alert.alert("Password updated", "We’ve logged you out on your other devices.");
    router.back();
  };

  return (
    <Screen variant="stack" keyboard>
      {formError ? <Banner tone="error" message={formError} /> : null}
      <PasswordField
        purpose="current"
        label="Current password"
        showLabel
        value={values.current}
        onChangeText={set("current")}
        error={errors.current}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => newRef.current?.focus()}
        autoFocus
      />
      <PasswordField
        ref={newRef}
        purpose="new"
        label="New password"
        showLabel
        value={values.password}
        onChangeText={set("password")}
        error={errors.password}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => confirmRef.current?.focus()}
      />
      <PasswordRules password={values.password} currentPassword={values.current} />
      <PasswordField
        ref={confirmRef}
        purpose="new"
        label="Confirm new password"
        showLabel
        value={values.confirm}
        onChangeText={set("confirm")}
        error={errors.confirm}
        returnKeyType="go"
        onSubmitEditing={save}
      />
      <Button label="Update password" onPress={save} loading={busy} />
    </Screen>
  );
}
