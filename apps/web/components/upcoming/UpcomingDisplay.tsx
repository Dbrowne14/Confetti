'use client'

import type { Person } from "@confetti/core/types";
import type { Circle } from "@confetti/core/types";
import {
  getUpcomingBirthdays,
  type UpcomingBirthday,
} from "@confetti/core/birthdays";
import { UpcomingBirthdayRow } from "@/components/birthday/UpcomingBirthdayRow";
import { formatPeopleCount, getCircleForPerson } from "@confetti/core/circles";
import { getDaysUntil } from "@confetti/core/dates";
import { searchPeople } from "@confetti/core/search";
import { groupUpcomingEntries } from "@confetti/core/upcoming";
import { useOwnBirthday } from "@/components/ownBirthday/OwnBirthdayProvider";
import { OwnBirthdayRow } from "@/components/ownBirthday/OwnBirthdayCards";
import { useToday } from "@/components/layout/TodayProvider";
import { NoBirthdays } from "@/components/birthday/NoBirthdays";
import { sectionLabelClass } from "@/components/ui/sectionLabel";

// Everyone, grouped This week / later this month / month by month. With a
// search, the matching people instead, under "{n} people". Your own
// birthday sits in date order (Phase 7.9), but never in search results.
export const UpcomingDisplay = ({
  people,
  circles,
  query,
}: {
  people: Person[];
  circles: Circle[];
  query: string;
}) => {
  const today = useToday();
  const { status: own } = useOwnBirthday();
  const search = query.trim();

  const row = (birthday: UpcomingBirthday, highlight?: string) => (
    <UpcomingBirthdayRow
      key={birthday.person.id}
      birthday={birthday}
      circle={getCircleForPerson(birthday.person, circles)}
      daysAway={getDaysUntil(birthday.date, today)}
      highlight={highlight}
    />
  );

  if (search) {
    const matches = getUpcomingBirthdays(searchPeople(people, search), today);
    return (
      <section className="flex flex-col gap-2">
        <h2 aria-live="polite" className={sectionLabelClass}>
          {formatPeopleCount(matches.length)}
        </h2>
        {matches.length === 0 ? (
          <p className="text-[15px] text-confetti-muted">
            No one matches “{search}”.
          </p>
        ) : (
          matches.map((birthday) => row(birthday, search))
        )}
      </section>
    );
  }

  const upcoming = getUpcomingBirthdays(people, today);
  if (upcoming.length === 0 && !own) return <NoBirthdays />;

  return (
    <div className="flex flex-col gap-6">
      {Array.from(groupUpcomingEntries(upcoming, own?.date ?? null, today), ([label, entries]) => (
        <section key={label} className="flex flex-col gap-2">
          <h2 className={sectionLabelClass}>{label}</h2>
          {entries.map((entry) =>
            entry.kind === "own" && own ? (
              <OwnBirthdayRow key="own" status={own} />
            ) : entry.kind === "person" ? (
              row(entry.birthday)
            ) : null,
          )}
        </section>
      ))}
      {upcoming.length === 0 && <NoBirthdays />}
    </div>
  );
};
