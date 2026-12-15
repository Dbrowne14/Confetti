import { describe, expect, it } from "vitest";
import { DEFAULT_REMINDER_SETTINGS, NO_OVERRIDES } from "@confetti/core/reminders";
import type { Person } from "@confetti/core/types";
import {
  buildDeliveries,
  getBirthdayGreeting,
  deliveryKey,
  getDueUsers,
  getUserReminders,
  toReminderSettings,
  type ReminderUser,
} from "@/lib/reminders/plan";

const user = (overrides: Partial<ReminderUser> = {}): ReminderUser => ({
  userId: "u1",
  timeZone: "Europe/London",
  settings: DEFAULT_REMINDER_SETTINGS,
  hasDevices: true,
  ...overrides,
});

const person = (id: number, birthMonth: number, birthDay: number): Person => ({
  id,
  firstName: `P${id}`,
  surname: null,
  birthMonth,
  birthDay,
  birthYear: null,
  circleId: null,
  giftNotes: null,
  reminders: NO_OVERRIDES,
});

describe("toReminderSettings", () => {
  it("uses the defaults without a row and reads a row", () => {
    expect(toReminderSettings(undefined)).toEqual(DEFAULT_REMINDER_SETTINGS);
    expect(
      toReminderSettings({
        user_id: "u1",
        week_before: false,
        day_before: true,
        on_the_day: true,
        delivery_time: "07:30:00",
        push_enabled: false,
        email_enabled: true,
        updated_at: "",
      }),
    ).toEqual({
      schedule: { week_before: false, day_before: true, on_the_day: true },
      deliveryMinutes: 450,
      pushEnabled: false,
      emailEnabled: true,
    });
  });
});

describe("getDueUsers", () => {
  const nine = new Date("2027-01-15T09:00:00Z");
  it("picks users at their delivery time in their own zone", () => {
    const due = getDueUsers(nine, [user(), user({ userId: "ny", timeZone: "America/New_York" })], false);
    expect(due.map((u) => [u.userId, u.date, u.channels])).toEqual([["u1", "2027-01-15", ["push"]]]);
  });
  it("needs a channel that can deliver", () => {
    expect(getDueUsers(nine, [user({ hasDevices: false })], true)).toEqual([]);
    const emailOnly = user({ hasDevices: false, settings: { ...DEFAULT_REMINDER_SETTINGS, emailEnabled: true } });
    expect(getDueUsers(nine, [emailOnly], false)).toEqual([]);
    expect(getDueUsers(nine, [emailOnly], true)[0].channels).toEqual(["email"]);
    const pushOff = user({ settings: { ...DEFAULT_REMINDER_SETTINGS, pushEnabled: false } });
    expect(getDueUsers(nine, [pushOff], true)).toEqual([]);
  });
  it("falls back to UTC for an unknown zone", () => {
    expect(getDueUsers(nine, [user({ timeZone: "Nowhere/Land" })], false)).toHaveLength(1);
  });
});

describe("reminders and deliveries", () => {
  it("finds a user's birthdays and builds one message per channel", () => {
    const reminders = getUserReminders("2027-01-15", [person(1, 1, 15), person(2, 1, 22), person(3, 3, 1)], DEFAULT_REMINDER_SETTINGS);
    expect(reminders.map((r) => [r.person.id, r.kind])).toEqual([
      [2, "week_before"],
      [1, "on_the_day"],
    ]);
    const deliveries = buildDeliveries(new Map([["push", reminders], ["email", []]]));
    expect(deliveries).toHaveLength(1);
    expect(deliveries[0].message.title).toBe("2 birthdays coming up");
    expect(deliveryKey(reminders[0], "push")).toBe("2|2027-01-22|week_before|push");
  });
});

describe("your own birthday greeting", () => {
  const user = {
    ownBirthday: { month: 1, day: 15, year: 1992, showAge: true },
    displayName: "Sam Taylor",
  };
  it("is due only on the day, never before", () => {
    expect(getBirthdayGreeting(user, "2027-01-15")).toEqual({ title: "Happy birthday, Sam", turning: 35 });
    expect(getBirthdayGreeting(user, "2027-01-14")).toBeNull();
    expect(getBirthdayGreeting(user, "2027-01-08")).toBeNull();
    expect(getBirthdayGreeting({ ownBirthday: null, displayName: "Sam" }, "2027-01-15")).toBeNull();
    expect(getBirthdayGreeting({ ...user, ownBirthday: { ...user.ownBirthday, showAge: false } }, "2027-01-15")).toEqual({
      title: "Happy birthday, Sam",
      turning: null,
    });
  });
  it("leads the message on each channel it was claimed for", () => {
    const reminders = getUserReminders("2027-01-15", [person(1, 1, 15)], DEFAULT_REMINDER_SETTINGS);
    const greeting = getBirthdayGreeting(user, "2027-01-15")!;
    const deliveries = buildDeliveries(
      new Map([["email", reminders], ["push", reminders]]),
      new Map([["email", greeting]]),
    );
    const email = deliveries.find((d) => d.channel === "email")!;
    expect(email.greeting).toBe(true);
    expect(email.message.title).toBe("Happy birthday, Sam");
    expect(email.message.body).toMatch(/^35 today\. Also celebrating: /);
    // Push already had its greeting: a normal reminder.
    expect(deliveries.find((d) => d.channel === "push")!.greeting).toBe(false);
  });
  it("sends the greeting alone when nobody else is due", () => {
    const deliveries = buildDeliveries(new Map([["email", []]]), new Map([["email", { title: "Happy birthday", turning: null }]]));
    expect(deliveries).toHaveLength(1);
    expect(deliveries[0].message).toEqual({ title: "Happy birthday", body: "Enjoy every bit of it." });
  });
});
