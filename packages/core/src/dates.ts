// Calendar-date helpers. Dates in the app are plain calendar days, held as a
// Date at local midnight (new Date(year, monthIndex, day)) and only ever read
// with getFullYear / getMonth / getDate, so they mean the same day on the
// server and in any browser.

const MS_PER_DAY = 1000 * 60 * 60 * 24;

// Indexed by Date#getMonth() (0 = January).
export const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

// Whole calendar days from `from` until `to`, ignoring time of day. Rounding
// absorbs the 23/25-hour days around daylight-saving changes.
export const getDaysUntil = (to: Date, from: Date) =>
  Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / MS_PER_DAY);

export const isLeapYear = (year: number) =>
  (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

// Days in a 1-based month. With no year (unknown birth year) February has 29,
// so 29 February stays a valid birthday.
export const getDaysInMonth = (month: number, year: number | null = null) => {
  if (month === 2) return year === null || isLeapYear(year) ? 29 : 28;
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
};

// ---- "Today" in a time zone -------------------------------------------------
// The app's "today" is the calendar date in the user's saved time zone
// (profiles.time_zone), worked out on the server and passed to the browser as
// "YYYY-MM-DD", so every device and the server agree on it.

export type IsoDate = string; // "YYYY-MM-DD"

// The calendar date it is at `now` in `timeZone`, e.g. "2026-12-09".
export const getIsoDateInTimeZone = (timeZone: string, now: Date): IsoDate => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
};

// "2026-12-09" -> local-midnight Date for 9 December 2026.
export const parseIsoDate = (isoDate: IsoDate): Date => {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
};

// ---- Labels -------------------------------------------------------------------
// Built from the English names above rather than toLocaleDateString, so they
// read the same on every runtime (mobile engines may lack locale data).

// "Thursday"
export const getWeekdayName = (date: Date) => days[(date.getDay() + 6) % 7];

// "22 October"
export const formatDayMonth = (date: Date) =>
  `${date.getDate()} ${monthNames[date.getMonth()]}`;

// "Thursday 22 October"
export const formatLongDate = (date: Date) =>
  `${getWeekdayName(date)} ${formatDayMonth(date)}`;

// "Fri 11 Dec"
export const formatShortDate = (date: Date) =>
  `${getWeekdayName(date).slice(0, 3)} ${date.getDate()} ${monthNames[date.getMonth()].slice(0, 3)}`;

// "2026-12-09" for a local-midnight Date (the inverse of parseIsoDate).
export const toIsoDate = (date: Date): IsoDate =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
