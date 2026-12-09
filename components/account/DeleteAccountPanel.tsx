"use client";

import { useActionState, useEffect, useState } from "react";
import { deleteAccount } from "@/lib/actions/account/deleteAccount";
import { FormState } from "@/lib/actions/formState";
import { pluralise } from "@/lib/utils/accountUtils";
import { Field } from "@/components/auth/Field";
import { Banner } from "@/components/auth/Banner";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { buttonStyles } from "@/components/auth/authStyles";
import { DialogHeader } from "./DialogHeader";

export const deleteAccountTitleId = "delete-account-title";
const initialState: FormState<"password"> = {};

export const DeleteAccountPanel = ({
  birthdayCount,
  circleCount,
  enabled,
  onClose,
  onBusyChange,
}: {
  birthdayCount: number;
  circleCount: number;
  // False until account deletion has been approved and switched on.
  enabled: boolean;
  onClose: () => void;
  onBusyChange: (busy: boolean) => void;
}) => {
  const [state, formAction, pending] = useActionState(deleteAccount, initialState);
  const [password, setPassword] = useState("");

  // While deleting, the sheet can't be dismissed.
  useEffect(() => {
    onBusyChange(pending);
  }, [pending, onBusyChange]);

  const passwordError = state.fieldErrors?.password;

  return (
    <div className="flex flex-col gap-5 overflow-y-auto px-6 pt-4 pb-6 lg:p-7">
      <DialogHeader
        id={deleteAccountTitleId}
        title="Delete your account?"
        onClose={onClose}
        canClose={!pending}
      />

      <div className="flex flex-col gap-3 text-[15px] text-confetti-ink">
        <p className="text-confetti-muted">This permanently deletes:</p>
        <ul className="flex flex-col gap-1.5">
          {[
            `${pluralise(birthdayCount, "birthday", "birthdays")} and their gift notes`,
            pluralise(circleCount, "circle", "circles"),
            "All reminders and settings",
          ].map((item) => (
            <li key={item} className="flex items-center gap-3">
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-confetti-danger" />
              {item}
            </li>
          ))}
        </ul>
        <p className="font-semibold">This can’t be undone.</p>
      </div>

      <form action={formAction} className="flex flex-col gap-4">
        {!enabled && (
          <Banner tone="error">
            Account deletion isn’t available yet.
          </Banner>
        )}
        {state.formError && enabled && <Banner tone="error">{state.formError}</Banner>}
        <Field
          label="Enter your password to confirm"
          htmlFor="delete-password"
          error={passwordError}
        >
          <PasswordInput
            id="delete-password"
            name="password"
            autoComplete="current-password"
            enterKeyHint="go"
            placeholder="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            readOnly={pending}
            disabled={!enabled}
            aria-invalid={passwordError ? true : undefined}
          />
        </Field>
        <div className="flex flex-col gap-1.5">
          <SubmitButton
            variant="danger"
            pending={pending}
            pendingLabel="Deleting…"
            disabled={!enabled || password === ""}
          >
            Delete account
          </SubmitButton>
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className={buttonStyles.ghost}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};
