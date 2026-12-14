"use client";

import { useActionState } from "react";
import { resetPassword, ResetField } from "@/lib/actions/auth/resetPassword";
import { logOut } from "@/lib/actions/auth/logOut";
import { FormState } from "@/lib/actions/formState";
import {
  getPasswordRules,
  validateNewPassword,
  validatePasswordConfirmation,
} from "@confetti/core/validation/auth";
import { AuthScreen } from "./AuthScreen";
import { AuthHeading } from "./AuthHeading";
import { Banner } from "./Banner";
import { Field } from "./Field";
import { PasswordInput } from "./PasswordInput";
import { PasswordRules } from "./PasswordRules";
import { SubmitButton } from "./SubmitButton";
import { useValidatedForm } from "./useValidatedForm";

const initialState: FormState<ResetField> = {};
const validators = {
  password: (v: Record<ResetField, string>) =>
    validateNewPassword(v.password) ? "" : null,
  confirmPassword: (v: Record<ResetField, string>) =>
    validatePasswordConfirmation(v.password, v.confirmPassword),
};

// No back button; "Cancel and log out" abandons the reset. Without it, a
// browser that opened a reset link but had the password changed elsewhere
// (another device or tab) stays held on this screen until the recovery
// flag expires.
export const ResetPasswordForm = () => {
  const [state, formAction, pending] = useActionState(resetPassword, initialState);
  const { values, bind, errorFor, validateAll } = useValidatedForm(
    validators,
    { password: "", confirmPassword: "" },
    state,
  );

  return (
    <AuthScreen>
      <AuthHeading
        title="Choose a new password"
        subtitle="Make it something you haven’t used here before."
      />
      <form
        action={(formData) => {
          if (validateAll()) formAction(formData);
        }}
        className="flex flex-col gap-4.5"
        noValidate
      >
        {state.formError && <Banner tone="error">{state.formError}</Banner>}
        <Field
          label="New password"
          htmlFor="password"
          error={errorFor("password")}
          after={
            <PasswordRules
              id="password-rules"
              rules={getPasswordRules(values.password)}
            />
          }
        >
          <PasswordInput
            {...bind("password", "password-rules")}
            id="password"
            autoComplete="new-password"
            enterKeyHint="next"
            readOnly={pending}
          />
        </Field>
        <Field
          label="Confirm new password"
          htmlFor="confirmPassword"
          error={errorFor("confirmPassword")}
        >
          <PasswordInput
            {...bind("confirmPassword")}
            id="confirmPassword"
            autoComplete="new-password"
            enterKeyHint="go"
            readOnly={pending}
          />
        </Field>
        <SubmitButton pending={pending} pendingLabel="Updating…" className="mt-1.5">
          Update password
        </SubmitButton>
      </form>
      <form action={logOut} className="mt-4 flex justify-center">
        <button
          type="submit"
          className="min-h-11 cursor-pointer rounded-lg px-2 text-sm font-semibold text-confetti-muted underline decoration-confetti-muted/40 underline-offset-4 hover:text-confetti-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink"
        >
          Cancel and log out
        </button>
      </form>
    </AuthScreen>
  );
};
