"use client";

import { useActionState } from "react";
import { signUp, SignUpField } from "@/lib/actions/auth/signUp";
import { FormState } from "@/lib/actions/formState";
import {
  getPasswordRules,
  validateEmail,
  validateName,
  validateNewPassword,
} from "@confetti/core/validation/auth";
import { AuthScreen } from "./AuthScreen";
import { AuthHeading } from "./AuthHeading";
import { Banner } from "./Banner";
import { Field } from "./Field";
import { PasswordInput } from "./PasswordInput";
import { PasswordRules } from "./PasswordRules";
import { SubmitButton } from "./SubmitButton";
import { FootLink } from "./FootLink";
import { authInput } from "./authStyles";
import { useValidatedForm } from "./useValidatedForm";

const initialState: FormState<SignUpField> = {};

const validators = {
  name: (v: Record<SignUpField, string>) => validateName(v.name),
  email: (v: Record<SignUpField, string>) => validateEmail(v.email),
  // The live rules explain password problems, so no message under the field.
  password: (v: Record<SignUpField, string>) =>
    validateNewPassword(v.password) ? "" : null,
};

export const SignupForm = ({
  defaultName = "",
  defaultEmail = "",
}: {
  defaultName?: string;
  defaultEmail?: string;
}) => {
  const [state, formAction, pending] = useActionState(signUp, initialState);
  const { values, bind, errorFor, validateAll } = useValidatedForm(
    validators,
    { name: defaultName, email: defaultEmail, password: "" },
    state,
  );

  const submit = (formData: FormData) => {
    if (!validateAll()) return;
    // Seeds the profile's time zone; editable later on Account.
    formData.set("timeZone", Intl.DateTimeFormat().resolvedOptions().timeZone);
    formAction(formData);
  };

  return (
    <AuthScreen
      back={{ href: "/login", label: "Back to log in" }}
      footer={
        <FootLink prompt="Already have an account?" href="/login" label="Log in" />
      }
    >
      <AuthHeading
        title="Create your account"
        subtitle="Keep every birthday that matters in one place."
      />

      <form action={submit} className="flex flex-col gap-4.5" noValidate>
        {state.formError && <Banner tone="error">{state.formError}</Banner>}

        <Field label="Your name" htmlFor="name" error={errorFor("name")}>
          <input
            {...bind("name")}
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
            placeholder="Your name"
            readOnly={pending}
            className={authInput}
          />
        </Field>

        <Field label="Email" htmlFor="email" error={errorFor("email")}>
          <input
            {...bind("email")}
            type="email"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            placeholder="you@example.com"
            readOnly={pending}
            className={authInput}
          />
        </Field>

        <Field
          label="Password"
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
            enterKeyHint="go"
            readOnly={pending}
          />
        </Field>

        <SubmitButton
          pending={pending}
          pendingLabel="Creating account…"
          className="mt-1.5"
        >
          Create account
        </SubmitButton>

        <p className="text-center text-[12.5px] leading-snug text-confetti-muted">
          By continuing you agree to the Terms and Privacy Policy.
        </p>
      </form>
    </AuthScreen>
  );
};
