// Pure planning for the reminder worker: who is due now, which birthdays,
// on which channels, and what the message says. No I/O, so it's unit tested
// (tests/reminderPlan.test.ts); run.ts does the reading and sending.

import { getIsoDateInTimeZone, type IsoDate } from "@confetti/core/dates";
import {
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

export type Delivery = { channel: Channel; reminders: DueReminder[]; message: ReminderMessage };

// One message per channel for the reminders this run claimed.
export const buildDeliveries = (claimed: Map<Channel, DueReminder[]>): Delivery[] =>
  Array.from(claimed, ([channel, reminders]) => ({
    channel,
    reminders,
    message: formatReminderMessage(reminders),
  })).filter((delivery) => delivery.reminders.length > 0);
