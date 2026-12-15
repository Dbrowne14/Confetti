// Pure planning for the reminder worker: who is due now, which birthdays,
// on which channels, and what the message says. No I/O, so it's unit tested
// (tests/reminderPlan.test.ts); run.ts does the reading and sending.

import { getIsoDateInTimeZone, parseIsoDate, type IsoDate } from "@confetti/core/dates";
import {
  formatHappyBirthday,
  getOwnBirthday,
  isOwnBirthdayOn,
  type OwnBirthday,
} from "@confetti/core/ownBirthday";
import {
  formatBirthdayGreeting,
  formatReminderMessage,
  getDueDeliveryDate,
  getRemindersOn,
  type DueReminder,
  type ReminderMessage,
  type ReminderSettings,
} from "@confetti/core/reminders";
import { isValidTimeZone } from "@confetti/core/timeZones";
import type { Person } from "@confetti/core/types";

export { toReminderSettings } from "@confetti/core/reminders";

export type Channel = "push" | "email";

export type ReminderUser = {
  userId: string;
  timeZone: string;
  settings: ReminderSettings;
  hasDevices: boolean;
  // The user's own birthday and name, for the greeting (Phase 7.9).
  ownBirthday?: OwnBirthday | null;
  displayName?: string | null;
};

export type Greeting = { title: string; turning: number | null };

// "Happy birthday, Sam" when `date` (the user's local date) is their own
// birthday. Only on the day: never a week or a day before.
export const getBirthdayGreeting = (
  user: Pick<ReminderUser, "ownBirthday" | "displayName">,
  date: IsoDate,
): Greeting | null => {
  const day = parseIsoDate(date);
  if (!user.ownBirthday || !isOwnBirthdayOn(user.ownBirthday, day)) return null;
  return {
    title: formatHappyBirthday(user.displayName ?? null),
    turning: getOwnBirthday(user.ownBirthday, day)?.turning ?? null,
  };
};

// Users whose delivery time is due at `now`, with the local date it's for.
export const getDueUsers = (now: Date, users: ReminderUser[], emailAvailable: boolean) =>
  users.flatMap((user) => {
    const channels = getChannels(user, emailAvailable);
    if (channels.length === 0) return [];
    const timeZone = isValidTimeZone(user.timeZone) ? user.timeZone : "UTC";
    const today = getIsoDateInTimeZone(timeZone, now);
    const date = getDueDeliveryDate(now, timeZone, user.settings.deliveryMinutes, today);
    return date ? [{ ...user, date, channels }] : [];
  });

export const getChannels = (user: ReminderUser, emailAvailable: boolean): Channel[] => [
  ...(user.settings.pushEnabled && user.hasDevices ? (["push"] as const) : []),
  ...(user.settings.emailEnabled && emailAvailable ? (["email"] as const) : []),
];

// The birthdays one user should hear about on `date`.
export const getUserReminders = (date: IsoDate, people: Person[], settings: ReminderSettings): DueReminder[] =>
  getRemindersOn(
    date,
    people.map((person) => ({ person, overrides: person.reminders })),
    settings.schedule,
  );

// The unique key of a delivery row; the database rejects a second one.
export const deliveryKey = (reminder: { person: { id: number }; birthdayDate: string; kind: string }, channel: Channel) =>
  `${reminder.person.id}|${reminder.birthdayDate}|${reminder.kind}|${channel}`;

export type Delivery = {
  channel: Channel;
  reminders: DueReminder[];
  greeting: boolean;
  message: ReminderMessage;
};

// One message per channel for what this run claimed. A claimed birthday
// greeting leads that channel's message, with the day's reminders after it.
export const buildDeliveries = (
  claimed: Map<Channel, DueReminder[]>,
  greetings: Map<Channel, Greeting> = new Map(),
): Delivery[] => {
  const channels = new Set<Channel>([...claimed.keys(), ...greetings.keys()]);
  return [...channels]
    .map((channel) => {
      const reminders = claimed.get(channel) ?? [];
      const greeting = greetings.get(channel);
      return {
        channel,
        reminders,
        greeting: greeting !== undefined,
        message: greeting ? formatBirthdayGreeting(greeting, reminders) : formatReminderMessage(reminders),
      };
    })
    .filter((delivery) => delivery.greeting || delivery.reminders.length > 0);
};
