'use client'

import type { Person } from "@confetti/core/types";
import type { Circle } from "@confetti/core/types";
import { getUpcomingBirthdays } from "@confetti/core/birthdays";
import { UpcomingBirthdayRow } from "@/components/birthday/UpcomingBirthdayRow";
import {
  filterPeopleByCircle,
  getCircleForPerson,
} from "@confetti/core/circles";
import { getDaysUntil } from "@confetti/core/dates";
import { groupUpcomingBirthdays } from "@confetti/core/upcoming";
import { useToday } from "@/components/layout/TodayProvider";
import { NoBirthdays } from "@/components/birthday/NoBirthdays";


export const UpcomingDisplay = ({
  people,
  circles,
  selectedCircle,
}: {
  people: Person[];
  circles: Circle[];
  selectedCircle: number | null;
}) => {
  const today = useToday();
  const upcoming = getUpcomingBirthdays(
    filterPeopleByCircle(people, selectedCircle),
    today,
  );

  if (upcoming.length === 0) {
    return (
      <NoBirthdays
        hasAnyBirthdays={people.length > 0}
        circleId={selectedCircle}
      />
    );
  }

  const groups = groupUpcomingBirthdays(upcoming, today);

  return (
    <div className="flex flex-col gap-6">
      {Array.from(groups, ([label, group]) => (
        <section key={label} className="flex flex-col gap-2">
          <h2 className="text-[10px] font-semibold tracking-[0.16em] text-confetti-muted uppercase">
            {label}
          </h2>
          {group.birthdays.map((birthday) => (
            <UpcomingBirthdayRow
              key={birthday.person.id}
              birthday={birthday}
              circle={getCircleForPerson(birthday.person, circles)}
              daysAway={getDaysUntil(birthday.date, today)}
            />
          ))}
        </section>
      ))}
    </div>
  );
};
