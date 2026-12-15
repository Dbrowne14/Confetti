import { describe, expect, it } from "vitest";
import {
  DEFAULT_REMINDER_SETTINGS,
  formatDeliveryTime,
  formatBirthdayGreeting,
  formatReminderMessage,
  getDueDeliveryDate,
  getPersonSchedule,
  getRemindersOn,
  getZonedInstant,
  NO_OVERRIDES,
  parseDeliveryTime,
  parseReminderOverrides,
  parseReminderSettings,
  setPersonReminder,
  type ReminderOverrides,
} from "../src/reminders";
import type { Person } from "../src/types";

const person = (id: number, firstName: string, birthMonth: number, birthDay: number, birthYear: number | null = null): Person => ({
  id,
  firstName,
  surname: null,
  birthMonth,
  birthDay,
  birthYear,
  circleId: null,
  giftNotes: null,
  reminders: NO_OVERRIDES,
});

const schedule = DEFAULT_REMINDER_SETTINGS.schedule;
const entry = (p: Person, overrides: ReminderOverrides = NO_OVERRIDES) => ({ person: p, overrides });

describe("delivery time", () => {
  it("formats and parses 15-minute steps", () => {
    expect(formatDeliveryTime(540)).toBe("09:00");
    expect(formatDeliveryTime(1425)).toBe("23:45");
    expect(parseDeliveryTime("09:00:00")).toBe(540);
    expect(parseDeliveryTime("07:15")).toBe(435);
    expect(parseDeliveryTime("09:10")).toBeNull();
    expect(parseDeliveryTime("24:00")).toBeNull();
    expect(parseDeliveryTime(9)).toBeNull();
  });
});

describe("zoned instants", () => {
  it("converts local times to UTC across zones and DST", () => {
    expect(getZonedInstant("Europe/London", "2027-01-15", 540).toISOString()).toBe("2027-01-15T09:00:00.000Z");
    expect(getZonedInstant("Europe/London", "2027-07-15", 540).toISOString()).toBe("2027-07-15T08:00:00.000Z");
    expect(getZonedInstant("America/New_York", "2027-01-15", 540).toISOString()).toBe("2027-01-15T14:00:00.000Z");
    expect(getZonedInstant("Asia/Kolkata", "2027-01-15", 540).toISOString()).toBe("2027-01-15T03:30:00.000Z");
    expect(getZonedInstant("UTC", "2027-01-15", 0).toISOString()).toBe("2027-01-15T00:00:00.000Z");
  });
});

describe("getDueDeliveryDate", () => {
  const at = (iso: string) => new Date(iso);
  it("is due from the delivery time for six hours", () => {
    expect(getDueDeliveryDate(at("2027-01-15T08:59:00Z"), "Europe/London", 540, "2027-01-15")).toBeNull();
    expect(getDueDeliveryDate(at("2027-01-15T09:00:00Z"), "Europe/London", 540, "2027-01-15")).toBe("2027-01-15");
    expect(getDueDeliveryDate(at("2027-01-15T14:59:00Z"), "Europe/London", 540, "2027-01-15")).toBe("2027-01-15");
    expect(getDueDeliveryDate(at("2027-01-15T15:00:00Z"), "Europe/London", 540, "2027-01-15")).toBeNull();
  });
  it("covers a late-evening time after midnight", () => {
    // 23:45 delivery, now 00:30 the next day (London, winter).
    expect(getDueDeliveryDate(at("2027-01-16T00:30:00Z"), "Europe/London", 1425, "2027-01-16")).toBe("2027-01-15");
  });
});

describe("getRemindersOn", () => {
  const sam = person(1, "Sam", 1, 22, 1990);
  const alex = person(2, "Alex", 1, 16);
  const jo = person(3, "Jo", 1, 15);
  it("finds birthdays 7, 1 and 0 days ahead", () => {
    const due = getRemindersOn("2027-01-15", [entry(sam), entry(alex), entry(jo)], schedule);
    expect(due.map((r) => [r.person.firstName, r.kind, r.birthdayDate])).toEqual([
      ["Sam", "week_before", "2027-01-22"],
      ["Alex", "day_before", "2027-01-16"],
      ["Jo", "on_the_day", "2027-01-15"],
    ]);
  });
  it("respects the schedule and per-person overrides", () => {
    const off = { ...schedule, week_before: false };
    expect(getRemindersOn("2027-01-15", [entry(sam)], off)).toEqual([]);
    expect(getRemindersOn("2027-01-15", [entry(sam, { ...NO_OVERRIDES, week_before: true })], off)).toHaveLength(1);
    expect(getRemindersOn("2027-01-15", [entry(jo, { ...NO_OVERRIDES, on_the_day: false })], schedule)).toEqual([]);
  });
  it("crosses into next year and handles 29 February", () => {
    const newYear = person(4, "Nia", 1, 2);
    expect(getRemindersOn("2026-12-26", [entry(newYear)], schedule)[0].birthdayDate).toBe("2027-01-02");
    const leap = person(5, "Lee", 2, 29);
    expect(getRemindersOn("2027-02-28", [entry(leap)], schedule)[0].birthdayDate).toBe("2027-02-28");
    expect(getRemindersOn("2028-02-28", [entry(leap)], schedule)[0].kind).toBe("day_before");
  });
});

describe("per-person overrides", () => {
  it("stores null when a choice matches the schedule", () => {
    const changed = setPersonReminder(NO_OVERRIDES, schedule, "day_before", false);
    expect(changed.day_before).toBe(false);
    expect(setPersonReminder(changed, schedule, "day_before", true).day_before).toBeNull();
    expect(getPersonSchedule(changed, schedule)).toEqual({ ...schedule, day_before: false });
  });
});

describe("formatReminderMessage", () => {
  it("words a single reminder", () => {
    const msg = formatReminderMessage([
      { person: person(1, "Sam", 1, 22, 1990), kind: "week_before", birthdayDate: "2027-01-22" },
    ]);
    expect(msg).toEqual({
      title: "Sam’s birthday is in 1 week",
      body: "22 January (turning 37). Time to sort a gift.",
      personId: 1,
    });
    expect(
      formatReminderMessage([{ person: person(2, "Jo", 1, 15), kind: "on_the_day", birthdayDate: "2027-01-15" }]).title,
    ).toBe("It’s Jo’s birthday today 🎉");
  });
  it("groups several by day", () => {
    const msg = formatReminderMessage([
      { person: person(1, "Sam", 1, 22), kind: "week_before", birthdayDate: "2027-01-22" },
      { person: person(2, "Alex", 1, 15), kind: "on_the_day", birthdayDate: "2027-01-15" },
      { person: person(3, "Jo", 1, 15), kind: "on_the_day", birthdayDate: "2027-01-15" },
    ]);
    expect(msg.title).toBe("3 birthdays coming up");
    expect(msg.body).toBe("Today: Alex and Jo. In 1 week: Sam.");
    expect(msg.personId).toBeUndefined();
  });
});

describe("parsing settings from clients", () => {
  it("accepts valid settings and rejects anything else", () => {
    expect(parseReminderSettings(DEFAULT_REMINDER_SETTINGS)).toEqual(DEFAULT_REMINDER_SETTINGS);
    expect(parseReminderSettings({ ...DEFAULT_REMINDER_SETTINGS, deliveryMinutes: 545 })).toBeNull();
    expect(parseReminderSettings({ ...DEFAULT_REMINDER_SETTINGS, pushEnabled: "yes" })).toBeNull();
    expect(parseReminderSettings({ ...DEFAULT_REMINDER_SETTINGS, schedule: { week_before: true } })).toBeNull();
    expect(parseReminderSettings(null)).toBeNull();
    expect(parseReminderOverrides({ week_before: null, day_before: false, on_the_day: true })).toEqual({
      week_before: null,
      day_before: false,
      on_the_day: true,
    });
    expect(parseReminderOverrides({ week_before: 1, day_before: null, on_the_day: null })).toBeNull();
  });
});

describe("formatBirthdayGreeting", () => {
  const date = "2026-12-19";
  it("greets alone", () => {
    expect(formatBirthdayGreeting({ title: "Happy birthday, Sam", turning: 34 }, [])).toEqual({
      title: "Happy birthday, Sam",
      body: "34 today.",
    });
    expect(formatBirthdayGreeting({ title: "Happy birthday", turning: null }, []).body).toBe("Enjoy every bit of it.");
  });
  it("adds anyone sharing the day, then the other reminders", () => {
    const message = formatBirthdayGreeting({ title: "Happy birthday, Sam", turning: null }, [
      { person: person(1, "Tess", 12, 19), kind: "on_the_day", birthdayDate: date },
      { person: person(2, "Ana", 12, 19), kind: "on_the_day", birthdayDate: date },
      { person: person(3, "Kim", 12, 20), kind: "day_before", birthdayDate: "2026-12-20" },
    ]);
    expect(message.body).toBe("Also celebrating: Tess and Ana. Tomorrow: Kim.");
  });
});
