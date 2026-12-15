// Birthday reminders: the schedule, when a user's reminders are due, which
// birthdays they cover and what they say. Shared by the web settings, the
// mobile settings and the server worker (apps/web/lib/reminders).
// See docs/notifications.md.

import { isBirthdayOn } from "./birthdays";
import type { Tables } from "./database";
import { formatDayMonth, parseIsoDate, toIsoDate, type IsoDate } from "./dates";
import type { Person } from "./types";

// ---- Schedule -----------------------------------------------------------------

export const REMINDER_KINDS = ["week_before", "day_before", "on_the_day"] as const;
export type ReminderKind = (typeof REMINDER_KINDS)[number];

// Days between the reminder and the birthday.
export const REMINDER_OFFSET_DAYS: Record<ReminderKind, number> = {
  week_before: 7,
  day_before: 1,
  on_the_day: 0,
};

// Labels as the web Reminders page shows them.
export const REMINDER_LABELS: Record<ReminderKind, { title: string; description: string }> = {
  week_before: { title: "1 week before", description: "Time to sort a gift" },
  day_before: { title: "1 day before", description: "A nudge to plan the message" },
  on_the_day: { title: "On the day", description: "So you never miss it" },
};

export type ReminderSchedule = Record<ReminderKind, boolean>;

export type ReminderSettings = {
  schedule: ReminderSchedule;
  // Minutes after local midnight, on a 15-minute step.
  deliveryMinutes: number;
  pushEnabled: boolean;
  emailEnabled: boolean;
};

// Used until the user first saves their settings (no row yet).
export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  schedule: { week_before: true, day_before: true, on_the_day: true },
  deliveryMinutes: 9 * 60,
  pushEnabled: true,
  emailEnabled: false,
};

// A person's own choices; null follows the user's schedule.
export type ReminderOverrides = Record<ReminderKind, boolean | null>;

export const NO_OVERRIDES: ReminderOverrides = {
  week_before: null,
  day_before: null,
  on_the_day: null,
};

// Which reminders a person gets.
export const getPersonSchedule = (
  overrides: ReminderOverrides,
  schedule: ReminderSchedule,
): ReminderSchedule => ({
  week_before: overrides.week_before ?? schedule.week_before,
  day_before: overrides.day_before ?? schedule.day_before,
  on_the_day: overrides.on_the_day ?? schedule.on_the_day,
});

// Toggling a person's reminder: stores null when it matches the schedule, so
// later changes to the schedule still apply to them.
export const setPersonReminder = (
  overrides: ReminderOverrides,
  schedule: ReminderSchedule,
  kind: ReminderKind,
  enabled: boolean,
): ReminderOverrides => ({
  ...overrides,
  [kind]: enabled === schedule[kind] ? null : enabled,
});

// ---- Delivery time ------------------------------------------------------------

export const DELIVERY_STEP_MINUTES = 15;

// Every choice from 00:00 to 23:45.
export const DELIVERY_TIMES: number[] = Array.from(
  { length: (24 * 60) / DELIVERY_STEP_MINUTES },
  (_, index) => index * DELIVERY_STEP_MINUTES,
);

const pad = (value: number) => String(value).padStart(2, "0");

// 540 -> "09:00" (24-hour, as stored and shown).
export const formatDeliveryTime = (minutes: number) =>
  `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

// "09:00" or "09:00:00" -> 540; null unless it's a valid 15-minute step.
export const parseDeliveryTime = (value: unknown): number | null => {
  if (typeof value !== "string") return null;
  const match = /^(\d{2}):(\d{2})(?::00)?$/.exec(value.trim());
  if (!match) return null;
  const minutes = Number(match[1]) * 60 + Number(match[2]);
  return Number(match[1]) < 24 && Number(match[2]) < 60 && minutes % DELIVERY_STEP_MINUTES === 0
    ? minutes
    : null;
};

// ---- Stored settings ------------------------------------------------------------

// A reminder_settings row as settings; no row means the defaults.
export const toReminderSettings = (row: Tables<"reminder_settings"> | null | undefined): ReminderSettings =>
  row
    ? {
        schedule: { week_before: row.week_before, day_before: row.day_before, on_the_day: row.on_the_day },
        deliveryMinutes: parseDeliveryTime(row.delivery_time) ?? DEFAULT_REMINDER_SETTINGS.deliveryMinutes,
        pushEnabled: row.push_enabled,
        emailEnabled: row.email_enabled,
      }
    : DEFAULT_REMINDER_SETTINGS;

export const toReminderSettingsColumns = (settings: ReminderSettings) => ({
  week_before: settings.schedule.week_before,
  day_before: settings.schedule.day_before,
  on_the_day: settings.schedule.on_the_day,
  delivery_time: formatDeliveryTime(settings.deliveryMinutes),
  push_enabled: settings.pushEnabled,
  email_enabled: settings.emailEnabled,
});

export const toReminderOverrideColumns = (overrides: ReminderOverrides) => ({
  remind_week_before: overrides.week_before,
  remind_day_before: overrides.day_before,
  remind_on_the_day: overrides.on_the_day,
});

const isBoolean = (value: unknown): value is boolean => typeof value === "boolean";
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

// Checks settings sent by a client (Server Action arguments are untrusted).
export const parseReminderSettings = (value: unknown): ReminderSettings | null => {
  if (!isRecord(value) || !isRecord(value.schedule)) return null;
  const { schedule, deliveryMinutes, pushEnabled, emailEnabled } = value;
  if (!REMINDER_KINDS.every((kind) => isBoolean(schedule[kind]))) return null;
  if (!isBoolean(pushEnabled) || !isBoolean(emailEnabled)) return null;
  if (typeof deliveryMinutes !== "number" || !DELIVERY_TIMES.includes(deliveryMinutes)) return null;
  return {
    schedule: {
      week_before: schedule.week_before as boolean,
      day_before: schedule.day_before as boolean,
      on_the_day: schedule.on_the_day as boolean,
    },
    deliveryMinutes,
    pushEnabled,
    emailEnabled,
  };
};

export const parseReminderOverrides = (value: unknown): ReminderOverrides | null => {
  if (!isRecord(value)) return null;
  const valid = REMINDER_KINDS.every((kind) => value[kind] === null || isBoolean(value[kind]));
  return valid
    ? {
        week_before: value.week_before as boolean | null,
        day_before: value.day_before as boolean | null,
        on_the_day: value.on_the_day as boolean | null,
      }
    : null;
};

// ---- When reminders are due ----------------------------------------------------

// The UTC offset of `timeZone` at `instant`, in minutes (London in summer: 60).
export const getZoneOffsetMinutes = (timeZone: string, instant: Date): number => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(instant);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  const asUtc = Date.UTC(
    part("year"),
    part("month") - 1,
    part("day"),
    part("hour"),
    part("minute"),
    part("second"),
  );
  return Math.round((asUtc - instant.getTime()) / 60000);
};

// The instant a local date and time happens in `timeZone`. A time skipped by
// a clock change lands just after it.
export const getZonedInstant = (timeZone: string, date: IsoDate, minutes: number): Date => {
  const [year, month, day] = date.split("-").map(Number);
  const wallClock = Date.UTC(year, month - 1, day, 0, minutes);
  const first = wallClock - getZoneOffsetMinutes(timeZone, new Date(wallClock)) * 60000;
  return new Date(wallClock - getZoneOffsetMinutes(timeZone, new Date(first)) * 60000);
};

// How late a reminder may still go out if a run was missed.
export const CATCH_UP_MINUTES = 6 * 60;

const addDays = (date: IsoDate, days: number): IsoDate => {
  const d = parseIsoDate(date);
  return toIsoDate(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));
};

// The user's local date whose delivery time has passed within the catch-up
// window at `now`, or null when nothing is due. (Yesterday counts for a late
// evening delivery time just before midnight.)
export const getDueDeliveryDate = (
  now: Date,
  timeZone: string,
  deliveryMinutes: number,
  today: IsoDate,
): IsoDate | null => {
  for (const date of [today, addDays(today, -1)]) {
    const due = getZonedInstant(timeZone, date, deliveryMinutes).getTime();
    if (due <= now.getTime() && now.getTime() < due + CATCH_UP_MINUTES * 60000) return date;
  }
  return null;
};

// ---- Which birthdays ------------------------------------------------------------

export type DueReminder = {
  person: Person;
  kind: ReminderKind;
  // The birthday this reminder is about (as celebrated that year).
  birthdayDate: IsoDate;
};

// Reminders sent on `date` (the user's local day): birthdays 7, 1 and 0 days
// later, for the kinds each person has switched on.
export const getRemindersOn = (
  date: IsoDate,
  people: { person: Person; overrides: ReminderOverrides }[],
  schedule: ReminderSchedule,
): DueReminder[] => {
  const due: DueReminder[] = [];
  for (const kind of REMINDER_KINDS) {
    const birthdayDate = addDays(date, REMINDER_OFFSET_DAYS[kind]);
    const day = parseIsoDate(birthdayDate);
    for (const { person, overrides } of people) {
      if (!getPersonSchedule(overrides, schedule)[kind]) continue;
      if (isBirthdayOn(person, day)) due.push({ person, kind, birthdayDate });
    }
  }
  return due;
};

// ---- Wording ----------------------------------------------------------------------

const fullName = (person: Person) => [person.firstName, person.surname].filter(Boolean).join(" ");

const turning = (reminder: DueReminder) => {
  const { birthYear } = reminder.person;
  if (birthYear === null) return "";
  const age = parseIsoDate(reminder.birthdayDate).getFullYear() - birthYear;
  return age > 0 ? ` (turning ${age})` : "";
};

const when: Record<ReminderKind, string> = {
  on_the_day: "today",
  day_before: "tomorrow",
  week_before: "in 1 week",
};

const listNames = (names: string[]) =>
  names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

export type ReminderMessage = {
  title: string;
  body: string;
  // Open this profile when tapped; undefined when the message covers several.
  personId?: number;
};

// On the user's own birthday (Phase 7.9): one message that greets them
// first. "Happy birthday, Sam" / "34 today. Also celebrating: Tess and
// Ana." Any other reminders due that day follow, as in the grouped message.
export const formatBirthdayGreeting = (
  greeting: { title: string; turning: number | null },
  reminders: DueReminder[],
): ReminderMessage => {
  const today = reminders.filter((r) => r.kind === "on_the_day").map((r) => fullName(r.person));
  const later = (["day_before", "week_before"] as const)
    .map((kind) => {
      const names = reminders.filter((r) => r.kind === kind).map((r) => fullName(r.person));
      if (names.length === 0) return null;
      const label = when[kind];
      return `${label[0].toUpperCase()}${label.slice(1)}: ${listNames(names)}.`;
    })
    .filter((line): line is string => line !== null);
  const lines = [
    greeting.turning === null ? null : `${greeting.turning} today.`,
    today.length > 0 ? `Also celebrating: ${listNames(today)}.` : null,
    ...later,
  ].filter((line): line is string => line !== null);
  return {
    title: greeting.title,
    body: lines.length > 0 ? lines.join(" ") : "Enjoy every bit of it.",
  };
};

// One message for everything due in a run: specific for a single reminder,
// grouped by day for several.
export const formatReminderMessage = (reminders: DueReminder[]): ReminderMessage => {
  if (reminders.length === 1) {
    const [reminder] = reminders;
    const name = fullName(reminder.person);
    const title =
      reminder.kind === "on_the_day" ? `It’s ${name}’s birthday today 🎉` : `${name}’s birthday is ${when[reminder.kind]}`;
    const date = formatDayMonth(parseIsoDate(reminder.birthdayDate));
    const body =
      reminder.kind === "on_the_day"
        ? `Send them a message${turning(reminder)}.`
        : reminder.kind === "day_before"
          ? `${date}${turning(reminder)}. A nudge to plan the message.`
          : `${date}${turning(reminder)}. Time to sort a gift.`;
    return { title, body, personId: reminder.person.id };
  }

  const lines = REMINDER_KINDS.slice()
    .reverse() // today first
    .map((kind) => {
      const names = reminders.filter((r) => r.kind === kind).map((r) => fullName(r.person));
      if (names.length === 0) return null;
      const label = when[kind];
      return `${label[0].toUpperCase()}${label.slice(1)}: ${listNames(names)}`;
    })
    .filter((line): line is string => line !== null);
  return { title: `${reminders.length} birthdays coming up`, body: lines.join(". ") + "." };
};
