import { describe, expect, it } from "vitest";
import {
  formatHappyBirthday,
  formatOwnBirthdayDetail,
  formatOwnBirthdaySetting,
  formatShowAgeHint,
  formatTurningToday,
  getGreetingName,
  getOwnBirthday,
  isOwnBirthdayOn,
  isOwnBirthdayNext,
  parseOwnBirthdayInput,
  toOwnBirthday,
  toOwnBirthdayColumns,
  type OwnBirthday,
} from "../src/ownBirthday";
import { groupUpcomingEntries } from "../src/upcoming";

const bday = (month: number, day: number, year: number | null = null, showAge = true): OwnBirthday => ({
  month,
  day,
  year,
  showAge,
});

describe("toOwnBirthday", () => {
  it("reads the profile columns, or none", () => {
    expect(toOwnBirthday({ birthday_month: 12, birthday_day: 19, birthday_year: 1992, show_age: false })).toEqual(
      bday(12, 19, 1992, false),
    );
    expect(toOwnBirthday({ birthday_month: null, birthday_day: null, birthday_year: null, show_age: true })).toBeNull();
  });
  it("treats a profile from before the migration as not set", () => {
    expect(toOwnBirthday({})).toBeNull();
    expect(toOwnBirthday(null)).toBeNull();
  });
  it("clears all columns on remove", () => {
    expect(toOwnBirthdayColumns(null)).toEqual({
      birthday_month: null,
      birthday_day: null,
      birthday_year: null,
      show_age: true,
    });
  });
});

describe("getOwnBirthday", () => {
  it("counts down and gives the age only with a year and Show my age", () => {
    const status = getOwnBirthday(bday(12, 19, 1992), new Date(2026, 11, 15));
    expect(status).toMatchObject({ daysUntil: 4, isToday: false, turning: 34 });
    expect(formatOwnBirthdayDetail(status!)).toBe("Sat 19 Dec · turning 34");
    expect(getOwnBirthday(bday(12, 19, 1992, false), new Date(2026, 11, 15))?.turning).toBeNull();
    const noYear = getOwnBirthday(bday(12, 19), new Date(2026, 11, 15))!;
    expect(noYear.turning).toBeNull();
    expect(formatOwnBirthdayDetail(noYear)).toBe("Sat 19 Dec");
  });
  it("is today on the day", () => {
    const status = getOwnBirthday(bday(12, 15, 1992), new Date(2026, 11, 15, 22, 30))!;
    expect(status).toMatchObject({ daysUntil: 0, isToday: true, turning: 34 });
    expect(formatTurningToday(status)).toBe("34 today. Enjoy every bit of it.");
    expect(formatTurningToday({ ...status, turning: null })).toBe("Enjoy every bit of it.");
  });
  it("crosses the year boundary", () => {
    const status = getOwnBirthday(bday(1, 2, 1990), new Date(2026, 11, 30))!;
    expect(status.daysUntil).toBe(3);
    expect(status.date.getFullYear()).toBe(2027);
    expect(status.turning).toBe(37);
  });
  it("celebrates 29 February on 28 February in other years", () => {
    expect(getOwnBirthday(bday(2, 29), new Date(2027, 1, 1))?.date).toEqual(new Date(2027, 1, 28));
    expect(getOwnBirthday(bday(2, 29), new Date(2028, 1, 1))?.date).toEqual(new Date(2028, 1, 29));
    expect(isOwnBirthdayOn(bday(2, 29), new Date(2027, 1, 28))).toBe(true);
    expect(isOwnBirthdayOn(null, new Date(2027, 1, 28))).toBe(false);
  });
  it("is in Next up only when it really is next", () => {
    const today = new Date(2026, 11, 15);
    const own = getOwnBirthday(bday(12, 22), today);
    const on = (day: number) => [{ date: new Date(2026, 11, day) }];
    expect(isOwnBirthdayNext(own, on(20))).toBe(false); // someone sooner
    expect(isOwnBirthdayNext(own, on(22))).toBe(true); // same day: alongside
    expect(isOwnBirthdayNext(own, on(28))).toBe(true); // yours first
    expect(isOwnBirthdayNext(own, [])).toBe(true); // nobody else
    expect(isOwnBirthdayNext(getOwnBirthday(bday(3, 1), today), [])).toBe(true); // months away
    expect(isOwnBirthdayNext(null, [])).toBe(false);
  });
});

describe("wording", () => {
  it("greets with the first word of the display name", () => {
    expect(getGreetingName("  Sam Taylor ")).toBe("Sam");
    expect(getGreetingName(null)).toBeNull();
    expect(getGreetingName("  ")).toBeNull();
    expect(formatHappyBirthday("Sam Taylor")).toBe("Happy birthday, Sam");
    expect(formatHappyBirthday(null)).toBe("Happy birthday");
  });
  it("formats the setting and the age hint", () => {
    expect(formatOwnBirthdaySetting(bday(2, 29))).toBe("29 February");
    const today = new Date(2026, 11, 15);
    expect(formatShowAgeHint({ month: 12, day: 19, year: 1992 }, today)).toBe("“Turning 34” on your day");
    expect(formatShowAgeHint({ month: 1, day: 2, year: 1992 }, today)).toBe("“Turning 35” on your day");
    expect(formatShowAgeHint({ month: 12, day: 19, year: null }, today)).toBe("Add a year to show your age");
  });
});

describe("parseOwnBirthdayInput", () => {
  const today = new Date(2026, 11, 15);
  it("accepts a day and month, with or without a year", () => {
    expect(parseOwnBirthdayInput({ month: "12", day: "19", year: "", showAge: true }, today)).toEqual({
      ok: true,
      data: bday(12, 19),
    });
    expect(parseOwnBirthdayInput({ month: 2, day: 29, year: 1992, showAge: "false" }, today)).toEqual({
      ok: true,
      data: bday(2, 29, 1992, false),
    });
    expect(parseOwnBirthdayInput({ month: 2, day: 29, year: null, showAge: true }, today).ok).toBe(true);
  });
  it("refuses impossible dates", () => {
    expect(parseOwnBirthdayInput({ month: 4, day: 31, year: "", showAge: true }, today).ok).toBe(false);
    expect(parseOwnBirthdayInput({ month: 2, day: 29, year: 1991, showAge: true }, today).ok).toBe(false);
    expect(parseOwnBirthdayInput({ month: "", day: 3, year: "", showAge: true }, today).ok).toBe(false);
    expect(parseOwnBirthdayInput({ month: 1, day: 1, year: 2027, showAge: true }, today).ok).toBe(false);
    expect(parseOwnBirthdayInput({ month: 1, day: 1, year: 1850, showAge: true }, today).ok).toBe(false);
    expect(parseOwnBirthdayInput({ month: 1, day: 1, year: "abc", showAge: true }, today).ok).toBe(false);
  });
});

describe("groupUpcomingEntries", () => {
  const today = new Date(2026, 11, 15); // Tuesday
  const entry = (id: number, month: number, day: number) => ({
    person: {
      id,
      firstName: `P${id}`,
      surname: null,
      birthDay: day,
      birthMonth: month,
      birthYear: null,
      circleId: null,
      giftNotes: null,
      reminders: { week_before: null, day_before: null, on_the_day: null },
    },
    date: new Date(month === 12 ? 2026 : 2027, month - 1, day),
  });
  it("puts your birthday in date order, before others that day", () => {
    const groups = groupUpcomingEntries(
      [entry(1, 12, 16), entry(2, 12, 19), entry(3, 1, 5)],
      new Date(2026, 11, 19),
      today,
    );
    expect([...groups.keys()]).toEqual(["This Week", "January 2027"]);
    expect(groups.get("This Week")!.map((e) => (e.kind === "own" ? "own" : e.birthday.person.id))).toEqual([
      1,
      "own",
      2,
    ]);
  });
  it("adds it at the end, or alone, and leaves it out with null", () => {
    expect([...groupUpcomingEntries([], new Date(2027, 2, 1), today).keys()]).toEqual(["March 2027"]);
    const groups = groupUpcomingEntries([entry(1, 12, 16)], null, today);
    expect(groups.get("This Week")).toHaveLength(1);
  });
});
