import { describe, expect, it } from "vitest";
import type { Person } from "../src/types";
import {
  getAgeTurning,
  getBirthdayInYear,
  getNextBirthdayDate,
  getNextBirthdays,
  getUpcomingBirthdays,
  isBirthdayOn,
  validateBirthDate,
} from "../src/birthdays";
import {
  getDaysInMonth,
  getDaysUntil,
  getIsoDateInTimeZone,
  isLeapYear,
  parseIsoDate,
} from "../src/dates";
import { getGroupLabel, groupUpcomingBirthdays } from "../src/upcoming";

const person = (overrides: Partial<Person>): Person => ({
  id: 1,
  firstName: "Ada",
  surname: null,
  birthDay: 1,
  birthMonth: 1,
  birthYear: null,
  circleId: null,
  giftNotes: null,
  reminders: { week_before: null, day_before: null, on_the_day: null },
  ...overrides,
});

const ymd = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].join("-");

describe("leap years", () => {
  it("follows the Gregorian rules", () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2026)).toBe(false);
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2000)).toBe(true);
  });
  it("gives February 29 days when the year is unknown", () => {
    expect(getDaysInMonth(2, null)).toBe(29);
    expect(getDaysInMonth(2, 2023)).toBe(28);
    expect(getDaysInMonth(4, null)).toBe(30);
    expect(getDaysInMonth(12, 2023)).toBe(31);
  });
});

describe("29 February birthdays", () => {
  const leapling = person({ birthDay: 29, birthMonth: 2 });

  it("fall on 28 February in non-leap years", () => {
    expect(ymd(getBirthdayInYear(leapling, 2027))).toBe("2027-2-28");
    expect(ymd(getBirthdayInYear(leapling, 2028))).toBe("2028-2-29");
  });
  it("show on the calendar on the right day", () => {
    expect(isBirthdayOn(leapling, new Date(2027, 1, 28))).toBe(true);
    expect(isBirthdayOn(leapling, new Date(2027, 2, 1))).toBe(false);
    expect(isBirthdayOn(leapling, new Date(2028, 1, 28))).toBe(false);
    expect(isBirthdayOn(leapling, new Date(2028, 1, 29))).toBe(true);
  });
  it("count down to 28 February in a non-leap year", () => {
    const today = new Date(2027, 1, 1);
    const next = getNextBirthdayDate(leapling, today);
    expect(ymd(next)).toBe("2027-2-28");
    expect(getDaysUntil(next, today)).toBe(27);
  });
});

describe("next birthday", () => {
  it("is today when the birthday is today", () => {
    const today = new Date(2026, 11, 9);
    const next = getNextBirthdayDate(person({ birthDay: 9, birthMonth: 12 }), today);
    expect(getDaysUntil(next, today)).toBe(0);
  });
  it("rolls into next year once passed", () => {
    const today = new Date(2026, 11, 9);
    const next = getNextBirthdayDate(person({ birthDay: 8, birthMonth: 12 }), today);
    expect(ymd(next)).toBe("2027-12-8");
  });
  it("sorts soonest first, then by name", () => {
    const today = new Date(2026, 11, 9);
    const list = getUpcomingBirthdays(
      [
        person({ id: 1, firstName: "Zoe", birthDay: 10, birthMonth: 12 }),
        person({ id: 2, firstName: "Amy", birthDay: 10, birthMonth: 12 }),
        person({ id: 3, firstName: "Bob", birthDay: 1, birthMonth: 1 }),
      ],
      today,
    );
    expect(list.map((b) => b.person.firstName)).toEqual(["Amy", "Zoe", "Bob"]);
  });
  it("only gives an age when the birth year is known", () => {
    expect(getAgeTurning(1990, 2027)).toBe(37);
    expect(getAgeTurning(null, 2027)).toBeNull();
  });
});

describe("next birthdays (shared date)", () => {
  const today = new Date(2026, 11, 9);
  const names = (people: Person[], on = today) =>
    getNextBirthdays(people, on).map((b) => b.person.firstName);

  it("is empty with no people", () => {
    expect(getNextBirthdays([], today)).toEqual([]);
  });
  it("has one entry for a single soonest birthday", () => {
    expect(
      names([
        person({ id: 1, firstName: "Amy", birthDay: 12, birthMonth: 12 }),
        person({ id: 2, firstName: "Bob", birthDay: 20, birthMonth: 12 }),
      ]),
    ).toEqual(["Amy"]);
  });
  it("includes two people sharing the date, in name order", () => {
    expect(
      names([
        person({ id: 1, firstName: "Zoe", birthDay: 12, birthMonth: 12 }),
        person({ id: 2, firstName: "Amy", birthDay: 12, birthMonth: 12 }),
        person({ id: 3, firstName: "Bob", birthDay: 13, birthMonth: 12 }),
      ]),
    ).toEqual(["Amy", "Zoe"]);
  });
  it("includes three or more, and nobody from later dates", () => {
    expect(
      names([
        person({ id: 1, firstName: "Cat", birthDay: 12, birthMonth: 12 }),
        person({ id: 2, firstName: "Amy", birthDay: 12, birthMonth: 12 }),
        person({ id: 3, firstName: "Bob", birthDay: 12, birthMonth: 12 }),
        person({ id: 4, firstName: "Dan", birthDay: 13, birthMonth: 12 }),
        person({ id: 5, firstName: "Eve", birthDay: 1, birthMonth: 1 }),
      ]),
    ).toEqual(["Amy", "Bob", "Cat"]);
  });
  it("groups by next occurrence, not birth year", () => {
    expect(
      names([
        person({ id: 1, firstName: "Old", birthDay: 12, birthMonth: 12, birthYear: 1950 }),
        person({ id: 2, firstName: "Kid", birthDay: 12, birthMonth: 12, birthYear: 2020 }),
      ]),
    ).toEqual(["Kid", "Old"]);
  });
  it("prefers birthdays today", () => {
    expect(
      names([
        person({ id: 1, firstName: "Amy", birthDay: 9, birthMonth: 12 }),
        person({ id: 2, firstName: "Bob", birthDay: 9, birthMonth: 12 }),
        person({ id: 3, firstName: "Cat", birthDay: 10, birthMonth: 12 }),
      ]),
    ).toEqual(["Amy", "Bob"]);
  });
  it("wraps past the end of the year", () => {
    const nye = new Date(2026, 11, 31);
    const next = getNextBirthdays(
      [
        person({ id: 1, firstName: "Bob", birthDay: 1, birthMonth: 1 }),
        person({ id: 2, firstName: "Amy", birthDay: 1, birthMonth: 1 }),
        person({ id: 3, firstName: "Cat", birthDay: 30, birthMonth: 12 }),
      ],
      nye,
    );
    expect(next.map((b) => b.person.firstName)).toEqual(["Amy", "Bob"]);
    expect(next.every((b) => ymd(b.date) === "2027-1-1")).toBe(true);
  });
  it("puts 29 February with 28 February in a non-leap year", () => {
    const feb = new Date(2027, 1, 1);
    expect(
      names(
        [
          person({ id: 1, firstName: "Leo", birthDay: 29, birthMonth: 2 }),
          person({ id: 2, firstName: "Amy", birthDay: 28, birthMonth: 2 }),
        ],
        feb,
      ),
    ).toEqual(["Amy", "Leo"]);
  });
});

describe("validateBirthDate", () => {
  const today = new Date(2026, 11, 9);
  const check = (day: number, month: number, year: number | null) =>
    validateBirthDate({ day, month, year }, today);

  it("accepts real dates, with or without a year", () => {
    expect(check(31, 12, 1990)).toBeNull();
    expect(check(29, 2, null)).toBeNull();
    expect(check(29, 2, 2024)).toBeNull();
    expect(check(9, 12, 2026)).toBeNull();
  });
  it("rejects dates that don't exist", () => {
    expect(check(31, 2, null)).toMatch(/doesn’t exist/);
    expect(check(31, 4, 1990)).toMatch(/doesn’t exist/);
    expect(check(29, 2, 2023)).toMatch(/leap year/);
    expect(check(0, 1, null)).not.toBeNull();
    expect(check(1, 13, null)).not.toBeNull();
  });
  it("rejects years before 1900 and dates in the future", () => {
    expect(check(1, 1, 1899)).not.toBeNull();
    expect(check(1, 1, 2027)).toMatch(/future/);
    expect(check(10, 12, 2026)).toMatch(/future/);
  });
});

describe("today in a time zone", () => {
  // 23:30 UTC on 9 Dec is already 10 Dec in Sydney and still 9 Dec in London.
  const instant = new Date(Date.UTC(2026, 11, 9, 23, 30));

  it("uses the saved zone's calendar date", () => {
    expect(getIsoDateInTimeZone("Europe/London", instant)).toBe("2026-12-09");
    expect(getIsoDateInTimeZone("Australia/Sydney", instant)).toBe("2026-12-10");
    expect(getIsoDateInTimeZone("America/Los_Angeles", instant)).toBe("2026-12-09");
  });
  it("round-trips to a local-midnight date", () => {
    expect(ymd(parseIsoDate("2026-12-10"))).toBe("2026-12-10");
  });
});

describe("upcoming grouping", () => {
  const birthday = (date: Date) => ({ person: person({}), date });

  it("keeps 'This Week' across a month boundary", () => {
    const today = new Date(2026, 11, 30); // Wednesday 30 Dec
    expect(getGroupLabel(birthday(new Date(2027, 0, 2)), today)).toBe("This Week");
    expect(getGroupLabel(birthday(new Date(2027, 0, 5)), today)).toBe("January 2027");
  });
  it("labels later this month, later months and next year", () => {
    const today = new Date(2026, 5, 1); // Monday 1 Jun
    expect(getGroupLabel(birthday(new Date(2026, 5, 7)), today)).toBe("This Week");
    expect(getGroupLabel(birthday(new Date(2026, 5, 20)), today)).toBe("Later this Month");
    expect(getGroupLabel(birthday(new Date(2026, 7, 1)), today)).toBe("August");
    expect(getGroupLabel(birthday(new Date(2027, 0, 1)), today)).toBe("January 2027");
  });
  it("keeps groups in chronological order", () => {
    const today = new Date(2026, 5, 1);
    const groups = groupUpcomingBirthdays(
      [new Date(2026, 5, 3), new Date(2026, 5, 20), new Date(2026, 6, 1)].map(birthday),
      today,
    );
    expect([...groups.keys()]).toEqual(["This Week", "Later this Month", "July"]);
  });
});
