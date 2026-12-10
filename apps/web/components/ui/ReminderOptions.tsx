"use client";

import { useId, useState, useTransition } from "react";
import {
  getPersonSchedule,
  REMINDER_KINDS,
  REMINDER_LABELS,
  setPersonReminder,
  type ReminderSchedule,
} from "@confetti/core/reminders";
import type { Person } from "@confetti/core/types";
import { updatePersonReminders } from "@/lib/actions/updatePersonReminders";
import { ErrorMessage } from "./ErrorMessage";
import { Switch } from "./Switch";

// A person's reminders on their profile. Switches show what they'll get;
// a choice that matches the default schedule is stored as "follow the
// schedule", so later changes on the Reminders page still apply to them.
export const ReminderOptions = ({
  person,
  schedule,
}: {
  person: Person;
  schedule: ReminderSchedule;
}) => {
  // Parent keys this by person, so another profile starts fresh.
  const [overrides, setOverrides] = useState(person.reminders);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const effective = getPersonSchedule(overrides, schedule);
  const baseId = useId();

  const toggle = (kind: (typeof REMINDER_KINDS)[number], enabled: boolean) => {
    const previous = overrides;
    const next = setPersonReminder(overrides, schedule, kind, enabled);
    setOverrides(next);
    setError(null);
    startTransition(async () => {
      const result = await updatePersonReminders(person.id, next);
      if (!result.success) {
        setOverrides(previous);
        setError(result.error);
      }
    });
  };

  return (
    <>
      <ul className="divide-y divide-confetti-border border-b border-confetti-border">
        {REMINDER_KINDS.map((kind) => {
          const labelId = `${baseId}-${kind}`;
          return (
            <li key={kind} className="flex items-center justify-between py-2.5">
              <span id={labelId} className="text-sm font-medium text-confetti-ink">
                {REMINDER_LABELS[kind].title}
              </span>
              <Switch
                checked={effective[kind]}
                onCheckedChange={(enabled) => toggle(kind, enabled)}
                labelledBy={labelId}
              />
            </li>
          );
        })}
      </ul>
      {error && <ErrorMessage message={error} />}
    </>
  );
};
