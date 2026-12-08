"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { logIn, LogInField } from "@/lib/actions/auth/logIn";
import { FormState } from "@/lib/actions/formState";
import { AuthScreen } from "./AuthScreen";
import { AuthHeading } from "./AuthHeading";
import { Banner } from "./Banner";
import { Field } from "./Field";
import { PasswordInput } from "./PasswordInput";
import { SubmitButton } from "./SubmitButton";
import { FootLink } from "./FootLink";
import { authInput, textLink } from "./authStyles";

const initialState: FormState<LogInField> = {};

export const LoginForm = ({
  notice,
}: {
  // A message carried over from another screen (e.g. after deleting an account).
  notice?: { tone: "success" | "error"; message: string };
}) => {
  const [state, formAction, pending] = useActionState(logIn, initialState);
  // Controlled so the values survive a failed attempt.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const hasCredentialsError = state.fieldErrors?.password !== undefined;
  const forgotHref = email.trim()
    ? `/forgot?email=${encodeURIComponent(email.trim())}`
    : "/forgot";

  return (
    <AuthScreen
      footer={
        <FootLink prompt="Don’t have an account?" href="/signup" label="Sign up" />
      }
    >
      <AuthHeading
        variant="brand"
        title="Confetti"
        subtitle="Welcome back. Let’s see who’s celebrating."
      />

      <form action={formAction} className="flex flex-col gap-4.5" noValidate>
        {state.formError ? (
          <Banner tone="error">{state.formError}</Banner>
        ) : (
          notice && <Banner tone={notice.tone}>{notice.message}</Banner>
        )}

        <Field label="Email" htmlFor="email">
          <input
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            readOnly={pending}
            className={authInput}
          />
        </Field>

        <Field
          label="Password"
          htmlFor="password"
          action={
            <Link href={forgotHref} className={`${textLink} -my-3 text-[13.5px]`}>
              Forgot password?
            </Link>
          }
        >
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            enterKeyHint="go"
            placeholder="••••••••"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            readOnly={pending}
            aria-invalid={hasCredentialsError || undefined}
          />
        </Field>

        <SubmitButton pending={pending} pendingLabel="Logging in…" className="mt-1.5">
          Log in
        </SubmitButton>
      </form>
    </AuthScreen>
  );
};
