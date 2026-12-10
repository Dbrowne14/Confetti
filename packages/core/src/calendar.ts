import { isBirthdayOn } from "./birthdays";
import type { Person } from "./types";

// The calendar grid runs Monday → Sunday.
export const weekdayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// ---- Dates ------------------------------------------------------------------

export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

// Every date shown in the month view, grouped into Monday-first weeks,
// including the leading/trailing days from adjacent months.
export const getCalendarWeeks = (year: number, month: number): Date[][] => {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // getDay() is Sunday-first; shift it so Monday = 0.
  const leadingDays = (new Date(year, month, 1).getDay() - 1 + 7) % 7;
  const numberOfWeeks = Math.ceil((leadingDays + daysInMonth) / 7);

  // Day numbers below 1 (or past the month's end) roll into the adjacent month.
  return Array.from({ length: numberOfWeeks }, (_, weekIndex) =>
    Array.from(
      { length: 7 },
      (_, dayIndex) =>
        new Date(year, month, 1 - leadingDays + weekIndex * 7 + dayIndex),
    ),
  );
};

// ---- Birthdays --------------------------------------------------------------
// Leap-day aware: 29 February birthdays show on 28 February in other years.
export const getBirthdaysForDate = (people: Person[], date: Date) =>
  people.filter((person) => isBirthdayOn(person, date));

export const formatBirthdayCount = (count: number) =>
  `${count} birthday${count === 1 ? "" : "s"}`;
