import type { UpcomingBirthday } from "./birthdays";
import { getDaysUntil, monthNames } from "./dates";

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

export const getGroupLabel = ({ date }: Pick<UpcomingBirthday, "date">, today: Date) => {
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

// Upcoming with the user's own birthday (Phase 7.9) in date order: before
// anyone else's on the same day, under the same group labels. Search leaves
// it out (it isn't a person), so callers pass null then.
export type UpcomingEntry =
  | { kind: "person"; birthday: UpcomingBirthday }
  | { kind: "own"; date: Date };

export const groupUpcomingEntries = (
  birthdays: UpcomingBirthday[],
  ownDate: Date | null,
  today: Date,
) => {
  const entries: UpcomingEntry[] = birthdays.map((birthday) => ({ kind: "person", birthday }));
  if (ownDate) {
    const index = entries.findIndex(
      (entry) => entry.kind === "person" && entry.birthday.date.getTime() >= ownDate.getTime(),
    );
    entries.splice(index === -1 ? entries.length : index, 0, { kind: "own", date: ownDate });
  }
  const groups = new Map<string, UpcomingEntry[]>();
  for (const entry of entries) {
    const date = entry.kind === "own" ? entry.date : entry.birthday.date;
    const label = getGroupLabel({ date }, today);
    groups.set(label, [...(groups.get(label) ?? []), entry]);
  }
  return groups;
};
