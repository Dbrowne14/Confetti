import type { Person } from "./types";
import { getDaysInMonth, isLeapYear, startOfDay } from "./dates";

// One person's next birthday occurrence.
export type UpcomingBirthday = {
  person: Person;
  date: Date;
};

type BirthDate = Pick<Person, "birthDay" | "birthMonth">;

// The date a birthday is celebrated in `year`. 29 February falls on
// 28 February in non-leap years.
export const getBirthdayInYear = (
  { birthDay, birthMonth }: BirthDate,
  year: number,
) => {
  const day =
    birthMonth === 2 && birthDay === 29 && !isLeapYear(year) ? 28 : birthDay;
  return new Date(year, birthMonth - 1, day);
};

// Whether `date` is a 29 February birthday moved to 28 February (a
// non-leap year), so lists can say "Born 29 Feb · celebrating 28th".
export const isLeapDayMoved = ({ birthDay, birthMonth }: BirthDate, date: Date) =>
  birthMonth === 2 && birthDay === 29 && date.getMonth() === 1 && date.getDate() === 28;

export const LEAP_DAY_NOTE = "Born 29 Feb · celebrating 28th";

// Whether the birthday is celebrated on `date` (leap-day aware).
export const isBirthdayOn = (person: BirthDate, date: Date) =>
  getBirthdayInYear(person, date.getFullYear()).getTime() ===
  startOfDay(date).getTime();

export const getNextBirthdayDate = (person: BirthDate, today: Date) => {
  const birthdayThisYear = getBirthdayInYear(person, today.getFullYear());

  return birthdayThisYear < startOfDay(today)
    ? getBirthdayInYear(person, today.getFullYear() + 1)
    : birthdayThisYear;
};

// Every person's next birthday, soonest first (then by name).
export const getUpcomingBirthdays = (
  people: Person[],
  today: Date,
): UpcomingBirthday[] =>
  people
    .map((person) => ({ person, date: getNextBirthdayDate(person, today) }))
    // map() made a new array, so sorting in place is safe (and avoids
    // toSorted(), which older mobile JS engines lack).
    .sort(
      (a, b) =>
        a.date.getTime() - b.date.getTime() ||
        a.person.firstName.localeCompare(b.person.firstName),
    );

export const getNextBirthday = (people: Person[], today: Date) =>
  getUpcomingBirthdays(people, today).at(0);

// Everyone celebrating on the soonest upcoming date (by next occurrence, not
// birth year), in name order. Empty when there are no people.
export const getNextBirthdays = (
  people: Person[],
  today: Date,
): UpcomingBirthday[] => {
  const upcoming = getUpcomingBirthdays(people, today);
  const first = upcoming.at(0);
  if (!first) return [];
  return upcoming.filter((b) => b.date.getTime() === first.date.getTime());
};

// Age turned on a birthday in `occurrenceYear`; null without a birth year.
export const getAgeTurning = (
  birthYear: number | null,
  occurrenceYear: number,
) => (birthYear === null ? null : occurrenceYear - birthYear);

// ---- Validation -------------------------------------------------------------

export const MIN_BIRTH_YEAR = 1900;

// Error message for an impossible birth date, or null when it's valid.
// `today` bounds the year: nobody can be born after it.
export const validateBirthDate = (
  { day, month, year }: { day: number; month: number; year: number | null },
  today: Date,
): string | null => {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    return "Choose a month.";
  }
  if (!Number.isInteger(day) || day < 1) return "Choose a day.";
  if (year !== null) {
    if (!Number.isInteger(year) || year < MIN_BIRTH_YEAR) {
      return `Enter a year from ${MIN_BIRTH_YEAR}, or leave it blank.`;
    }
    if (year > today.getFullYear()) {
      return "The year can’t be in the future.";
    }
  }
  if (day > getDaysInMonth(month, year)) {
    return month === 2 && day === 29
      ? `${year} wasn’t a leap year, so it had no 29 February.`
      : "That date doesn’t exist. Check the day and month.";
  }
  if (year !== null && new Date(year, month - 1, day) > startOfDay(today)) {
    return "The birthday can’t be in the future.";
  }
  return null;
};

// ---- Formatting -------------------------------------------------------------

// 0 → "today", within a week → "in 3 days", otherwise compact "12d".
export const SOON_THRESHOLD_DAYS = 8;

export const formatDaysAway = (daysAway: number) => {
  if (daysAway === 0) return "today";
  if (daysAway < SOON_THRESHOLD_DAYS)
    return `in ${daysAway} day${daysAway === 1 ? "" : "s"}`;
  return `${daysAway}d`;
};
