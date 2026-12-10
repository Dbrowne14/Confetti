import { Person } from "@confetti/core/types";
import { getDaysUntil } from "@confetti/core/dates";
import { monthNames } from "@confetti/core/dates";

export const ProfileBirthdayDetails = ({
  next,
  today,
  person,
}: {
  next: Date;
  today: Date;
  person: Person;
}) => {
  const daysAway = getDaysUntil(next, today);
  const { birthYear } = person;
  const day = next.toLocaleDateString("en-GB", {
    weekday: "long",
  });
  return (
    <div className="flex items-end justify-between gap-4 rounded-2xl bg-confetti-ink px-4 py-4 text-confetti-surface shadow-raised">
      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="text-[10px] font-semibold tracking-[0.12em] text-confetti-surface/60 uppercase">
          Next birthday
        </h3>
        <p className="font-serif text-xl leading-tight font-semibold">
          {day} {next.getDate()} {monthNames[next.getMonth()]}
        </p>
        {birthYear !== null && (
          <p className="text-xs text-confetti-surface/70">
            Turns {next.getFullYear() - birthYear}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-end">
        {daysAway === 0 ? (
          <span className="font-serif text-2xl leading-none font-semibold text-confetti-coral">
            Today
          </span>
        ) : (
          <>
            <span className="font-serif text-4xl leading-none font-semibold text-confetti-coral tabular-nums">
              {daysAway}
            </span>
            <span className="mt-1.5 text-[10px] font-semibold tracking-[0.12em] text-confetti-surface/60 uppercase">
              day{daysAway === 1 ? "" : "s"} to go
            </span>
          </>
        )}
      </div>
    </div>
  );
};
