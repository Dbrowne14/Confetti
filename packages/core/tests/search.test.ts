import { describe, expect, it } from "vitest";
import { isLeapDayMoved } from "../src/birthdays";
import { formatShortDate } from "../src/dates";
import { matchesPerson, searchPeople, splitMatches } from "../src/search";
import type { Person } from "../src/types";

const person = (firstName: string, surname: string | null): Person => ({
  id: 1,
  firstName,
  surname,
  birthDay: 1,
  birthMonth: 1,
  birthYear: null,
  circleId: null,
  giftNotes: null,
  reminders: { week_before: null, day_before: null, on_the_day: null },
});

describe("search", () => {
  it("matches first name, surname and full name, ignoring case", () => {
    expect(matchesPerson(person("Testing", "Reminders"), "te")).toBe(true);
    expect(matchesPerson(person("Ann", "Smith"), "SMI")).toBe(true);
    expect(matchesPerson(person("Ann", "Smith"), "ann sm")).toBe(true);
    expect(matchesPerson(person("Ann", null), "bob")).toBe(false);
    expect(searchPeople([person("Ann", null)], "  ")).toEqual([]);
  });
  it("marks every match for highlighting", () => {
    expect(splitMatches("Test Edit", "te")).toEqual([
      { text: "Te", match: true },
      { text: "st Edit", match: false },
    ]);
    expect(splitMatches("Anna Banana", "an")).toEqual([
      { text: "An", match: true },
      { text: "na B", match: false },
      { text: "an", match: true },
      { text: "", match: false },
      { text: "an", match: true },
      { text: "a", match: false },
    ].filter((run) => run.text !== ""));
    expect(splitMatches("Ann", "")).toEqual([{ text: "Ann", match: false }]);
  });
});

describe("leap days and short dates", () => {
  it("notes a 29 February birthday moved to the 28th", () => {
    const leap = { birthDay: 29, birthMonth: 2 };
    expect(isLeapDayMoved(leap, new Date(2027, 1, 28))).toBe(true);
    expect(isLeapDayMoved(leap, new Date(2028, 1, 29))).toBe(false);
    expect(isLeapDayMoved({ birthDay: 28, birthMonth: 2 }, new Date(2027, 1, 28))).toBe(false);
  });
  it("formats short dates", () => {
    expect(formatShortDate(new Date(2026, 11, 11))).toBe("Fri 11 Dec");
  });
});
