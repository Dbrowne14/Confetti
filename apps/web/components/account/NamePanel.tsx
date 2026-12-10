"use client";

import { useActionState } from "react";
import { updateDisplayName } from "@/lib/actions/account/updateProfile";
import { FormState } from "@/lib/actions/formState";
import { validateName } from "@confetti/core/validation/auth";
import { Field } from "@/components/auth/Field";
import { Banner } from "@/components/auth/Banner";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { authInput, buttonStyles } from "@/components/auth/authStyles";
import { useValidatedForm } from "@/components/auth/useValidatedForm";
import { DialogHeader } from "./DialogHeader";
import { useOnSuccess } from "./useOnSuccess";

const titleId = "name-panel-title";
const initialState: FormState<"name"> = {};
const validators = { name: (v: Record<"name", string>) => validateName(v.name) };

export const namePanelTitleId = titleId;

export const NamePanel = ({
  currentName,
  onClose,
  onSaved,
}: {
  currentName: string;
  onClose: () => void;
  onSaved: (message: string) => void;
}) => {
  const [state, formAction, pending] = useActionState(updateDisplayName, initialState);
  const { bind, errorFor, validateAll } = useValidatedForm(
    validators,
    { name: currentName },
    state,
  );
  useOnSuccess(state, onSaved);

  return (
    <div className="flex flex-col gap-6 overflow-y-auto px-6 pt-4 pb-6 lg:p-7">
      <DialogHeader id={titleId} title="Your name" onClose={onClose} canClose={!pending} />
      <form
        action={(formData) => {
          if (validateAll()) formAction(formData);
        }}
        className="flex flex-col gap-4.5"
        noValidate
      >
        {state.formError && <Banner tone="error">{state.formError}</Banner>}
        <Field label="Name" htmlFor="name" error={errorFor("name")}>
          <input
            {...bind("name")}
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="done"
            readOnly={pending}
            className={authInput}
          />
        </Field>
        <p className="-mt-2 text-[12.5px] leading-snug text-confetti-muted">
          Shown on your account and in reminder emails.
        </p>
        <div className="flex flex-col gap-1.5">
          <SubmitButton pending={pending} pendingLabel="Saving…">
            Save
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
