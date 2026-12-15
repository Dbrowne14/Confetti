import { colours } from "./tokens";
import { isBirthdayOn } from "./birthdays";
import { monthNames } from "./dates";
import { getCircleTint, NEUTRAL_DAY_FILL, UNCATEGORISED_COLOUR } from "./palette";
import type { Circle, Person } from "./types";

// The calendar grid runs Monday → Sunday.
export const weekdayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// ---- Dates ------------------------------------------------------------------

export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

// Every date shown in the month view, grouped into Monday-first weeks,
// including the leading/trailing days from adjacent months.
// With `fixedWeeks`, always six weeks, so the grid never changes height.
export const getCalendarWeeks = (
  year: number,
  month: number,
  { fixedWeeks = false }: { fixedWeeks?: boolean } = {},
): Date[][] => {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // getDay() is Sunday-first; shift it so Monday = 0.
  const leadingDays = (new Date(year, month, 1).getDay() - 1 + 7) % 7;
  const numberOfWeeks = fixedWeeks ? 6 : Math.ceil((leadingDays + daysInMonth) / 7);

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

// ---- Day markers ------------------------------------------------------------
// How a calendar day shows its birthdays (mobile, Phase 7.5):
// - fill: the circle's tint when every birthday shares one circle; neutral
//   when circles mix or any is Uncategorised; none without birthdays.
// - 1–3 people: a dot each in their circle colour, grouped by circle.
// - 4 or more: no dots; a count bubble with the total instead.

export const MAX_DAY_DOTS = 3;

export type DayMarkers = {
  fill: string | null;
  // The user's own birthday (Phase 7.9): an ink square with the logo's
  // confetti. Not counted in `count`; other people's markers stay.
  isOwnBirthday: boolean;
  dots: string[]; // empty when there are none, or a count bubble instead
  count: number;
  // Each circle once, in dot order ("Uncategorised" for people without one).
  circleNames: string[];
};

export const getDayMarkers = (
  birthdays: Person[],
  circles: Circle[],
  { isOwnBirthday = false }: { isOwnBirthday?: boolean } = {},
): DayMarkers => {
  const own = isOwnBirthday ? colours.ink : null;
  if (birthdays.length === 0) {
    return { fill: own, isOwnBirthday, dots: [], count: 0, circleNames: [] };
  }

  // Group by circle, in the circles' own order, Uncategorised last.
  const rank = (person: Person) => {
    const index = circles.findIndex((circle) => circle.id === person.circleId);
    return index === -1 ? circles.length : index;
  };
  const sorted = birthdays
    .map((person) => ({ person, rank: rank(person) }))
    .sort((a, b) => a.rank - b.rank);

  const ranks = new Set(sorted.map((entry) => entry.rank));
  const single = ranks.size === 1 ? circles[sorted[0].rank] : undefined;

  return {
    fill: own ?? (single ? getCircleTint(single.colour) : NEUTRAL_DAY_FILL),
    isOwnBirthday,
    dots:
      birthdays.length > MAX_DAY_DOTS
        ? []
        : sorted.map((entry) => circles[entry.rank]?.colour ?? UNCATEGORISED_COLOUR.dot),
    count: birthdays.length,
    circleNames: [...ranks].map((r) => circles[r]?.name ?? "Uncategorised"),
  };
};

// "22 December, today, 2 birthdays: Uni, family". Never colour alone.
export const formatDayLabel = (
  date: Date,
  markers: DayMarkers,
  { isToday = false, isSelected = false }: { isToday?: boolean; isSelected?: boolean } = {},
) => {
  const parts = [`${date.getDate()} ${monthNames[date.getMonth()]}`];
  if (isToday) parts.push("today");
  if (isSelected) parts.push("selected");
  if (markers.isOwnBirthday) parts.push("your birthday");
  if (markers.count > 0) {
    parts.push(`${formatBirthdayCount(markers.count)}: ${markers.circleNames.join(", ")}`);
  }
  return parts.join(", ");
};
