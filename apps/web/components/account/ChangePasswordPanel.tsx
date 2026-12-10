"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  changePassword,
  ChangePasswordField,
} from "@/lib/actions/account/changePassword";
import { FormState } from "@/lib/actions/formState";
import {
  getPasswordRules,
  validateNewPassword,
  validatePasswordConfirmation,
} from "@confetti/core/validation/auth";
import { Field } from "@/components/auth/Field";
import { Banner } from "@/components/auth/Banner";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { PasswordRules } from "@/components/auth/PasswordRules";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { textLink } from "@/components/auth/authStyles";
import { useValidatedForm } from "@/components/auth/useValidatedForm";
import { DialogHeader } from "./DialogHeader";
import { useOnSuccess } from "./useOnSuccess";

export const changePasswordTitleId = "change-password-title";
const initialState: FormState<ChangePasswordField> = {};

type Values = Record<ChangePasswordField, string>;
const validators = {
  currentPassword: (v: Values) =>
    v.currentPassword === "" ? "Enter your current password." : null,
  password: (v: Values) =>
    validateNewPassword(v.password, v.currentPassword) ? "" : null,
  confirmPassword: (v: Values) =>
    validatePasswordConfirmation(v.password, v.confirmPassword),
};

export const ChangePasswordPanel = ({
  email,
  onClose,
  onSaved,
}: {
  email: string;
  onClose: () => void;
  onSaved: (message: string) => void;
}) => {
  const [state, formAction, pending] = useActionState(changePassword, initialState);
  const { values, bind, errorFor, validateAll, isValid } = useValidatedForm(
    validators,
    { currentPassword: "", password: "", confirmPassword: "" },
    state,
  );
  useOnSuccess(state, onSaved);

  return (
    <div className="mx-auto flex w-full max-w-140 flex-col gap-7 px-5 pt-3 pb-8 lg:max-w-none lg:p-7">
      <DialogHeader
        id={changePasswordTitleId}
        title="Change password"
        onClose={onClose}
        mobileBack
        canClose={!pending}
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
          label="Current password"
          htmlFor="currentPassword"
          error={errorFor("currentPassword")}
        >
          <PasswordInput
            {...bind("currentPassword")}
            id="currentPassword"
            autoComplete="current-password"
            enterKeyHint="next"
            readOnly={pending}
          />
        </Field>
        <Field
          label="New password"
          htmlFor="password"
          error={errorFor("password")}
          after={
            <PasswordRules
              id="new-password-rules"
              rules={getPasswordRules(values.password, values.currentPassword)}
            />
          }
        >
          <PasswordInput
            {...bind("password", "new-password-rules")}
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
        {/* Stays disabled until every rule passes and the confirmation matches. */}
        <SubmitButton
          pending={pending}
          pendingLabel="Updating…"
          disabled={!isValid}
          className="mt-1.5"
        >
          Update password
        </SubmitButton>
        <p className="text-center">
          <Link
            href={`/forgot?email=${encodeURIComponent(email)}`}
            className={`${textLink} text-[13.5px]`}
          >
            Forgot your current password?
          </Link>
        </p>
      </form>
    </div>
  );
};
