"use client";

import type { Circle } from "@confetti/core/types";
import type { Person } from "@confetti/core/types";
import { BirthdayRow } from "@/components/birthday/BirthdayRow";
import { getCircleForPerson } from "@confetti/core/circles";
import { getDaysUntil } from "@confetti/core/dates";
import { getNextBirthday } from "@confetti/core/birthdays";
import { useProfile } from "../profile/ProfileProvider";
import { useToday } from "@/components/layout/TodayProvider";
import { NoBirthdays } from "@/components/birthday/NoBirthdays";

type NextUpProps = {
  people: Person[];
  circles: Circle[];
  hasAnyBirthdays: boolean;
  circleId: number | null;
};

export const NextUp = ({
  people,
  circles,
  hasAnyBirthdays,
  circleId,
}: NextUpProps) => {
  const today = useToday();
  // Undefined when the current circle filter leaves nobody to show.
  const next = getNextBirthday(people, today);
  const { openProfile } = useProfile();
  return (
    <section className="flex flex-col gap-1 rounded-3xl bg-confetti-surface p-3 sm:gap-3 sm:p-6">
      <h2 className="text-[9px] flex sm:text-[11px] font-semibold tracking-[0.16em] text-confetti-muted uppercase">
        Next Up
      </h2>
      {next ? (
        <button
          type="button"
          className="w-full cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink"
          onClick={() => openProfile(next.person.id)}
        >
          <NextBirthday
            person={next.person}
            circle={getCircleForPerson(next.person, circles)}
            date={next.date}
            daysAway={getDaysUntil(next.date, today)}
          />
        </button>
      ) : (
        <NoBirthdays hasAnyBirthdays={hasAnyBirthdays} circleId={circleId} />
      )}
    </section>
  );
};

const NextBirthday = ({
  person,
  circle,
  date,
  daysAway,
}: {
  person: Person;
  circle: Circle | undefined;
  date: Date;
  daysAway: number;
}) => (
  <div className="flex items-center gap-4">
    <BirthdayRow
      person={person}
      circle={circle}
      occurrenceYear={date.getFullYear()}
      size="compact"
    />
    <div className="flex shrink-0 flex-col items-end">
      <span className="text-[17px] leading-none font-bold text-confetti-ink tabular-nums sm:text-[34px]">
        {daysAway}
      </span>
      <span className="mt-2 text-[9px] sm:text-[11px] font-semibold tracking-[0.14em] text-confetti-muted uppercase">
        day{daysAway === 1 ? "" : "s"}
      </span>
    </div>
  </div>
);
