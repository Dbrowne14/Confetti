// The user's own birthday (Phase 7.9, "The burst"). It lives on their
// profile, not as a person: it's never in circles, search, dots or counts.
// It reuses the same date maths as everyone else's birthdays (29 February
// is celebrated on 28 February in non-leap years), and "today" is the date
// in the profile's time zone, as everywhere else.
import { getAgeTurning, getNextBirthdayDate, isBirthdayOn, validateBirthDate } from "./birthdays";
import { formatDayMonth, formatShortDate, getDaysUntil, startOfDay } from "./dates";

export type OwnBirthday = {
  month: number;
  day: number;
  year: number | null;
  showAge: boolean; // "Show my age": "turning 34" on the day and in lists
};

type BirthdayColumns = {
  birthday_month: number | null;
  birthday_day: number | null;
  birthday_year: number | null;
  show_age: boolean;
};

// From the profile row; null when no birthday is set. The apps read
// profiles with select("*"), so before the Phase 7.9 migration the columns
// are simply missing: that reads as "not set" too.
export const toOwnBirthday = (row: Partial<BirthdayColumns> | null | undefined): OwnBirthday | null =>
  row?.birthday_month == null || row.birthday_day == null
    ? null
    : {
        month: row.birthday_month,
        day: row.birthday_day,
        year: row.birthday_year ?? null,
        showAge: row.show_age ?? true,
      };

// For saving; `null` clears all four ("Remove").
export const toOwnBirthdayColumns = (birthday: OwnBirthday | null): BirthdayColumns =>
  birthday === null
    ? { birthday_month: null, birthday_day: null, birthday_year: null, show_age: true }
    : {
        birthday_month: birthday.month,
        birthday_day: birthday.day,
        birthday_year: birthday.year,
        show_age: birthday.showAge,
      };

const asBirthDate = (birthday: OwnBirthday) => ({ birthMonth: birthday.month, birthDay: birthday.day });

// How far off the next one is, and the age to show (only with a year and
// "Show my age" on).
export type OwnBirthdayStatus = {
  date: Date;
  daysUntil: number;
  isToday: boolean;
  turning: number | null;
};

export const getOwnBirthday = (
  birthday: OwnBirthday | null,
  today: Date,
): OwnBirthdayStatus | null => {
  if (!birthday) return null;
  const date = getNextBirthdayDate(asBirthDate(birthday), today);
  const daysUntil = getDaysUntil(date, startOfDay(today));
  const age = birthday.showAge ? getAgeTurning(birthday.year, date.getFullYear()) : null;
  return { date, daysUntil, isToday: daysUntil === 0, turning: age !== null && age > 0 ? age : null };
};

// Whether `date` is the user's birthday (calendar cell).
export const isOwnBirthdayOn = (birthday: OwnBirthday | null, date: Date) =>
  birthday !== null && isBirthdayOn(asBirthDate(birthday), date);

// Next up shows "Your birthday" only when it really is next: no one else's
// birthday comes sooner (on the same day it sits alongside theirs). It never
// jumps the queue (owner decision, 16 Dec 2026; the plan put it first within
// 30 days, which hid the friend you need to act for).
export const isOwnBirthdayNext = (
  status: OwnBirthdayStatus | null,
  nextOthers: { date: Date }[],
): status is OwnBirthdayStatus => {
  if (status === null) return false;
  const first = nextOthers.at(0);
  return first === undefined || status.date.getTime() <= first.date.getTime();
};

// ---- Wording ----------------------------------------------------------------

export const OWN_BIRTHDAY_TITLE = "Your birthday";
export const OWN_BIRTHDAY_INTRO = "Confetti will make it feel a little special. Only you can see it.";

// The greeting uses the first word of the display name ("Sam Taylor" ->
// "Sam"); with no name, none.
export const getGreetingName = (displayName: string | null) =>
  (displayName ?? "").trim().split(/\s+/)[0] || null;

// "Happy birthday, Sam" or "Happy birthday".
export const formatHappyBirthday = (displayName: string | null) => {
  const name = getGreetingName(displayName);
  return name ? `Happy birthday, ${name}` : "Happy birthday";
};

// "Sat 19 Dec · turning 34", or "Sat 19 Dec".
export const formatOwnBirthdayDetail = (status: OwnBirthdayStatus) =>
  status.turning === null
    ? formatShortDate(status.date)
    : `${formatShortDate(status.date)} · turning ${status.turning}`;

// Under the greeting: "34 today. Enjoy every bit of it."
export const formatTurningToday = (status: OwnBirthdayStatus) =>
  status.turning === null
    ? "Enjoy every bit of it."
    : `${status.turning} today. Enjoy every bit of it.`;

// The Account row: "19 December".
export const formatOwnBirthdaySetting = (birthday: OwnBirthday) =>
  formatDayMonth(new Date(2000, birthday.month - 1, birthday.day)); // 2000: a leap year

export const SHOW_AGE_LABEL = "Show my age";
// Under the switch while editing: "“Turning 34” on your day". The age is the
// one at the next birthday (this year's if it hasn't passed yet).
export const formatShowAgeHint = (
  draft: { month: number | null; day: number | null; year: number | null },
  today: Date,
) => {
  if (draft.year === null) return "Add a year to show your age";
  const next =
    draft.month === null || draft.day === null
      ? today
      : getNextBirthdayDate({ birthMonth: draft.month, birthDay: draft.day }, today);
  const age = next.getFullYear() - draft.year;
  return age > 0 ? `“Turning ${age}” on your day` : "Add a year to show your age";
};

// ---- Validation -------------------------------------------------------------

export type OwnBirthdayInput = {
  month: unknown;
  day: unknown;
  year: unknown; // number, "" / null for none
  showAge: unknown;
};

type Parsed<T> = { ok: true; data: T } | { ok: false; error: string };

const toInt = (value: unknown) =>
  typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;

// The same rules as everyone's birthdays: a real day of the month (29
// February always, or in a leap year when a year is given), and a year from
// 1900 up to this year.
export const parseOwnBirthdayInput = (input: OwnBirthdayInput, today: Date): Parsed<OwnBirthday> => {
  const month = toInt(input.month);
  const day = toInt(input.day);
  const rawYear = input.year;
  const year =
    rawYear === null || rawYear === undefined || (typeof rawYear === "string" && rawYear.trim() === "")
      ? null
      : toInt(rawYear);
  const error = validateBirthDate({ day, month, year }, today);
  if (error) return { ok: false, error };
  return {
    ok: true,
    data: { month, day, year, showAge: input.showAge !== false && input.showAge !== "false" },
  };
};
