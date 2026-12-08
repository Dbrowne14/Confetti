"use client";

import { useActionState } from "react";
import { updateTimeZone } from "@/lib/actions/account/updateProfile";
import { FormState } from "@/lib/actions/formState";
import { TimeZoneGroup } from "@/lib/utils/timeZoneUtils";
import { Field, fieldErrorId } from "@/components/auth/Field";
import { Banner } from "@/components/auth/Banner";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { authInput, buttonStyles } from "@/components/auth/authStyles";
import { DialogHeader } from "./DialogHeader";
import { useOnSuccess } from "./useOnSuccess";

export const timeZonePanelTitleId = "time-zone-panel-title";
const initialState: FormState<"timeZone"> = {};

// A native <select>: the platform picker (wheel on iOS, list on Android) is
// the most usable option on small screens and maps directly to React Native.
export const TimeZonePanel = ({
  currentTimeZone,
  groups,
  onClose,
  onSaved,
}: {
  currentTimeZone: string;
  groups: TimeZoneGroup[];
  onClose: () => void;
  onSaved: (message: string) => void;
}) => {
  const [state, formAction, pending] = useActionState(updateTimeZone, initialState);
  useOnSuccess(state, onSaved);
  const error = state.fieldErrors?.timeZone;

  return (
    <div className="flex flex-col gap-6 overflow-y-auto px-6 pt-4 pb-6 lg:p-7">
      <DialogHeader
        id={timeZonePanelTitleId}
        title="Time zone"
        onClose={onClose}
        canClose={!pending}
      />
      <form action={formAction} className="flex flex-col gap-4.5">
        {state.formError && <Banner tone="error">{state.formError}</Banner>}
        <Field label="Time zone" htmlFor="timeZone" error={error}>
          <div className="relative">
            <select
              id="timeZone"
              name="timeZone"
              defaultValue={currentTimeZone}
              disabled={pending}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? fieldErrorId("timeZone") : "time-zone-help"}
              className={`${authInput} cursor-pointer appearance-none pr-10`}
            >
              {groups.map((group) => (
                <optgroup key={group.region} label={group.region}>
                  {group.zones.map((zone) => (
                    <option key={zone.value} value={zone.value}>
                      {zone.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              className="pointer-events-none absolute top-1/2 right-4 size-3.5 -translate-y-1/2 text-confetti-muted"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3.5 6L8 10.5 12.5 6" />
            </svg>
          </div>
        </Field>
        <p id="time-zone-help" className="-mt-2 text-[12.5px] leading-snug text-confetti-muted">
          Reminders are sent at your chosen time in this time zone.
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
