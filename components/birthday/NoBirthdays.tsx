"use client";

import { useBirthdayForm } from "@/components/birthdayForm/BirthdayFormProvider";

// Empty state for lists of birthdays. With no birthdays at all it invites the
// first one; when a circle filter leaves nobody, it says so.
export const NoBirthdays = ({
  hasAnyBirthdays,
  circleId = null,
}: {
  hasAnyBirthdays: boolean;
  circleId?: number | null;
}) => {
  const { openAddBirthday } = useBirthdayForm();

  return (
    <div className="flex flex-col items-start gap-2">
      <p className="text-[15px] text-confetti-muted">
        {hasAnyBirthdays
          ? "No one in this circle yet."
          : "No birthdays yet. Add the first one and it’ll show up here."}
      </p>
      <button
        type="button"
        onClick={() =>
          openAddBirthday(circleId === null ? undefined : { circleId })
        }
        className="-mx-2 min-h-11 rounded-lg px-2 text-sm font-semibold text-confetti-ink underline decoration-confetti-ink/30 underline-offset-4 hover:decoration-confetti-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink"
      >
        Add a birthday
      </button>
    </div>
  );
};
