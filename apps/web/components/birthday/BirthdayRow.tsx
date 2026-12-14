import type { Circle } from "@confetti/core/types";
import type { Person } from "@confetti/core/types";
import {
  getBirthdayInYear,
  isLeapDayMoved,
  LEAP_DAY_NOTE,
} from "@confetti/core/birthdays";
import { compareColours } from "@confetti/core/colour";
import { monthNames } from "@confetti/core/dates";
import { UNCATEGORISED_COLOUR } from "@confetti/core/palette";
import { getFullName, splitMatches } from "@confetti/core/search";

type BirthdayRowProps = {
  person: Person;
  circle: Circle | undefined;
  // The year of the birthday being shown, so the age matches that occurrence.
  occurrenceYear: number;
  // "compact" is the smaller badge/text used in list views like Upcoming.
  size?: "default" | "compact";
  // Marks the characters matching a search in coral bold.
  highlight?: string;
};

const sizeStyles = {
  default: {
    badge: "size-12 sm:size-13",
    month: "text-[9px] sm:text-[10px]",
    day: "text-lg sm:text-xl",
    name: "text-[15px] sm:text-base",
    meta: "text-sm",
  },
  compact: {
    badge: "size-10",
    month: "text-[8px]",
    day: "text-base",
    name: "text-sm",
    meta: "text-xs",
  },
};

export const BirthdayRow = ({
  person,
  circle,
  occurrenceYear,
  size = "default",
  highlight,
}: BirthdayRowProps) => {
  const styles = sizeStyles[size];
  // The day it's celebrated that year: 29 Feb shows 28 in non-leap years.
  const date = getBirthdayInYear(person, occurrenceYear);
  const leapDayMoved = isLeapDayMoved(person, date);
  const textTone = circle ? compareColours(circle.colour) : "dark";
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3 text-left sm:gap-3.5">
      <div
        className={`flex ${styles.badge} shrink-0 flex-col items-center justify-center rounded-full text-confetti-ink ${textTone === "dark" ? "text-confetti-ink" : "text-confetti-surface"}`}
        style={{
          backgroundColor: circle?.colour ?? UNCATEGORISED_COLOUR.disc,
        }}
      >
        <span
          className={`${styles.month} leading-none font-semibold tracking-[0.12em] uppercase`}
        >
          {monthNames[date.getMonth()].slice(0, 3)}
        </span>

        <span
          className={`mt-0.5 ${styles.day} leading-none font-semibold tabular-nums`}
        >
          {date.getDate()}
        </span>
      </div>

      <div className="min-w-0 flex-1 text-left">
        <div
          className={`truncate ${styles.name} leading-snug font-semibold text-confetti-ink`}
        >
          {highlight
            ? splitMatches(getFullName(person), highlight).map((run, index) =>
                run.match ? (
                  <mark
                    key={index}
                    className="bg-transparent font-bold text-confetti-coral"
                  >
                    {run.text}
                  </mark>
                ) : (
                  run.text
                ),
              )
            : getFullName(person)}
        </div>

        <div
          className={`flex min-w-0 items-center ${styles.meta} leading-snug text-confetti-muted`}
        >
          {leapDayMoved ? (
            <span className="truncate">{LEAP_DAY_NOTE}</span>
          ) : (
            <span className="truncate">{circle?.name ?? "Uncategorised"}</span>
          )}

          {!leapDayMoved && person.birthYear !== null && (
            <span className="shrink-0">
              &nbsp;· turns {occurrenceYear - person.birthYear}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
export const TurnsYear = ({
  person,
  occurrenceYear,
}: {
  person: Person;
  occurrenceYear: number;
}) => {
  return (
    <>
      {person.birthYear !== null && (
        <span className="shrink-0">
          · turns {occurrenceYear - person.birthYear}
        </span>
      )}
    </>
  );
};
