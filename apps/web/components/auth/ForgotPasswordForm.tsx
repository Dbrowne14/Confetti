"use client";

import { useActionState } from "react";
import { requestPasswordReset } from "@/lib/actions/auth/requestPasswordReset";
import { FormState } from "@/lib/actions/formState";
import { validateEmail } from "@confetti/core/validation/auth";
import { AuthScreen } from "./AuthScreen";
import { AuthHeading } from "./AuthHeading";
import { Field } from "./Field";
import { SubmitButton } from "./SubmitButton";
import { FootLink } from "./FootLink";
import { authInput } from "./authStyles";
import { useValidatedForm } from "./useValidatedForm";

const initialState: FormState<"email"> = {};
const validators = {
  email: (v: Record<"email", string>) => validateEmail(v.email),
};

export const ForgotPasswordForm = ({ defaultEmail }: { defaultEmail: string }) => {
  const [state, formAction, pending] = useActionState(
    requestPasswordReset,
    initialState,
  );
  const { bind, errorFor, validateAll } = useValidatedForm(
    validators,
    { email: defaultEmail },
    state,
  );

  return (
    <AuthScreen
      back={{ href: "/login", label: "Back to log in" }}
      footer={
        <FootLink prompt="Remembered it?" href="/login" label="Back to log in" />
      }
    >
      <AuthHeading
        title="Reset your password"
        subtitle="Enter the email you signed up with and we’ll send you a link to choose a new one."
      />
      <form
        action={(formData) => {
          if (validateAll()) formAction(formData);
        }}
        className="flex flex-col gap-4.5"
        noValidate
      >
        <Field label="Email" htmlFor="email" error={errorFor("email")}>
          <input
            {...bind("email")}
            type="email"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="go"
            placeholder="you@example.com"
            readOnly={pending}
            className={authInput}
          />
        </Field>
        <SubmitButton pending={pending} pendingLabel="Sending…" className="mt-1.5">
          Send reset link
        </SubmitButton>
      </form>
    </AuthScreen>
  );
};
