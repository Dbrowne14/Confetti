import type { UpcomingBirthday } from "@/lib/utils/birthdayUtils";
import { getDaysUntil, monthNames } from "@/lib/utils/dateUtils";

export type BirthdayGroup = {
  birthdays: UpcomingBirthday[];
};

// From today through the end of the current Monday–Sunday week, even when the
// week runs into next month.
export const isThisWeek = (date: Date, today: Date) => {
  // getDay() is Sunday-first; shift it so Monday = 0.
  const daysLeftThisWeek = 6 - ((today.getDay() + 6) % 7);
  const daysUntil = getDaysUntil(date, today);

  return daysUntil >= 0 && daysUntil <= daysLeftThisWeek;
};

export const getGroupLabel = ({ date }: UpcomingBirthday, today: Date) => {
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();
  const isThisYear = year === today.getFullYear();
  const isThisMonth = isThisYear && date.getMonth() === today.getMonth();

  if (isThisWeek(date, today)) return "This Week";
  if (isThisMonth) return "Later this Month";
  if (isThisYear) return month;
  return `${month} ${year}`;
};

// `birthdays` must already be chronological: groups keep the order in which
// their label is first seen, so they come out chronological too.
export const groupUpcomingBirthdays = (
  birthdays: UpcomingBirthday[],
  today: Date,
) => {
  const groups = new Map<string, BirthdayGroup>();

  for (const birthday of birthdays) {
    const label = getGroupLabel(birthday, today);
    const group = groups.get(label);

    if (group) {
      group.birthdays.push(birthday);
    } else {
      groups.set(label, { birthdays: [birthday] });
    }
  }

  return groups;
};
