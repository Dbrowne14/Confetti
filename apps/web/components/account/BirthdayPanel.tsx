"use client";

import { useActionState, useState } from "react";
import { updateBirthday } from "@/lib/actions/account/updateBirthday";
import { FormState } from "@/lib/actions/formState";
import { getDaysInMonth, monthNames } from "@confetti/core/dates";
import {
  formatShowAgeHint,
  OWN_BIRTHDAY_INTRO,
  OWN_BIRTHDAY_TITLE,
  SHOW_AGE_LABEL,
  type OwnBirthday,
} from "@confetti/core/ownBirthday";
import { Banner } from "@/components/auth/Banner";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { authInput, authLabel } from "@/components/auth/authStyles";
import { Switch } from "@/components/ui/Switch";
import { useToday } from "@/components/layout/TodayProvider";
import { LogoMark } from "@/components/ownBirthday/LogoMark";
import { DialogHeader } from "./DialogHeader";
import { useOnSuccess } from "./useOnSuccess";

export const birthdayPanelTitleId = "birthday-panel-title";
const initialState: FormState<"date" | "year"> = {};
const days = Array.from({ length: 31 }, (_, index) => index + 1);

const chip =
  "flex h-10 cursor-pointer items-center justify-center rounded-xl border text-sm font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink disabled:cursor-not-allowed disabled:opacity-30 motion-reduce:transition-none";
const chipState = (selected: boolean) =>
  selected
    ? "border-confetti-ink bg-confetti-ink text-confetti-surface"
    : "border-confetti-border bg-confetti-surface text-confetti-ink hover:border-confetti-ink/30";

// Your own birthday: month chips, then day chips (days the month doesn't
// have are disabled; 29 February always allowed), an optional year and
// "Show my age". Only the user ever sees it.
export const BirthdayPanel = ({
  current,
  onClose,
  onSaved,
}: {
  current: OwnBirthday | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) => {
  const today = useToday();
  const [state, formAction, pending] = useActionState(updateBirthday, initialState);
  useOnSuccess(state, onSaved);
  const [month, setMonth] = useState<number | null>(current?.month ?? null);
  const [day, setDay] = useState<number | null>(current?.day ?? null);
  const [year, setYear] = useState(current?.year ? String(current.year) : "");
  const [showAge, setShowAge] = useState(current?.showAge ?? true);
  const maxDay = month === null ? 31 : getDaysInMonth(month);
  const parsedYear = /^\d{4}$/.test(year) ? Number(year) : null;

  const pickMonth = (value: number) => {
    setMonth(value);
    setDay((d) => (d !== null && d > getDaysInMonth(value) ? null : d));
  };

  return (
    <div className="flex flex-col gap-6 overflow-y-auto px-6 pt-4 pb-6 lg:p-7">
      <DialogHeader id={birthdayPanelTitleId} title={OWN_BIRTHDAY_TITLE} onClose={onClose} canClose={!pending} />
      <div className="-mt-3 flex items-start gap-3">
        <LogoMark className="mt-0.5 size-7" />
        <p className="text-[14px] leading-snug text-confetti-muted">{OWN_BIRTHDAY_INTRO}</p>
      </div>

      <form action={formAction} className="flex flex-col gap-5">
        {state.formError && <Banner tone="error">{state.formError}</Banner>}
        <input type="hidden" name="month" value={month ?? ""} />
        <input type="hidden" name="day" value={day ?? ""} />
        <input type="hidden" name="showAge" value={String(showAge)} />

        <fieldset className="flex flex-col gap-2.5">
          <legend className={`${authLabel} mb-2.5 text-[11px]`}>Month</legend>
          <div role="radiogroup" aria-label="Month" className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
            {monthNames.map((name, index) => (
              <button
                key={name}
                type="button"
                role="radio"
                aria-checked={month === index + 1}
                aria-label={name}
                disabled={pending}
                onClick={() => pickMonth(index + 1)}
                className={`${chip} ${chipState(month === index + 1)}`}
              >
                {name.slice(0, 3)}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2.5">
          <legend className={`${authLabel} mb-2.5 text-[11px]`}>Day</legend>
          <div
            role="radiogroup"
            aria-label="Day"
            aria-describedby={state.fieldErrors?.date ? "birthday-date-error" : undefined}
            className="grid grid-cols-7 gap-1.5"
          >
            {days.map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={day === value}
                disabled={pending || value > maxDay}
                onClick={() => setDay(value)}
                className={`${chip} ${chipState(day === value)}`}
              >
                {value}
              </button>
            ))}
          </div>
          {state.fieldErrors?.date && (
            <p id="birthday-date-error" className="text-[13px] font-medium text-confetti-danger">
              {state.fieldErrors.date}
            </p>
          )}
        </fieldset>

        <div className="flex flex-col gap-2">
          <label htmlFor="birthday-year" className={`${authLabel} text-[11px]`}>
            Year (optional)
          </label>
          <input
            id="birthday-year"
            name="year"
            value={year}
            onChange={(event) => setYear(event.target.value.replace(/\D/g, "").slice(0, 4))}
            inputMode="numeric"
            autoComplete="bday-year"
            placeholder="e.g. 1992"
            disabled={pending}
            aria-invalid={state.fieldErrors?.year ? true : undefined}
            aria-describedby={state.fieldErrors?.year ? "birthday-year-error" : undefined}
            className={`${authInput} w-36`}
          />
          {state.fieldErrors?.year && (
            <p id="birthday-year-error" className="text-[13px] font-medium text-confetti-danger">
              {state.fieldErrors.year}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-confetti-group px-4 py-3">
          <span className="flex min-w-0 flex-1 flex-col">
            <span id="show-age-label" className="text-[15px] font-semibold text-confetti-ink">
              {SHOW_AGE_LABEL}
            </span>
            <span id="show-age-hint" className="text-[13px] text-confetti-muted">
              {formatShowAgeHint({ month, day, year: parsedYear }, today)}
            </span>
          </span>
          <Switch
            checked={showAge}
            onCheckedChange={setShowAge}
            labelledBy="show-age-label"
            describedBy="show-age-hint"
          />
        </div>

        <div className="flex gap-2">
          {current && (
            <SubmitButton
              variant="secondary"
              pending={false}
              disabled={pending}
              pendingLabel="Removing…"
              className="flex-1 border-confetti-danger text-confetti-danger"
              name="intent"
              value="remove"
            >
              Remove
            </SubmitButton>
          )}
          <SubmitButton
            pending={pending}
            pendingLabel="Saving…"
            disabled={month === null || day === null}
            className="flex-1"
            name="intent"
            value="save"
          >
            Save
          </SubmitButton>
        </div>
      </form>
    </div>
  );
};
