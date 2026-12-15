import { describe, expect, it } from "vitest";
import {
  LIMITS,
  parseCircleInput,
  parsePersonInput,
} from "../src/validation/records";
import { toPerson, toPersonColumns } from "../src/database";

const today = new Date(2026, 11, 10);
const person = {
  firstName: " Ada ",
  lastName: "",
  day: "29",
  month: "2",
  year: "",
  circleId: "",
};

describe("parsePersonInput (plain values, as mobile forms send them)", () => {
  it("accepts a valid birthday and normalises blanks to null", () => {
    expect(parsePersonInput(person, today)).toEqual({
      ok: true,
      data: {
        firstName: "Ada",
        surname: null,
        birthDay: 29,
        birthMonth: 2,
        birthYear: null,
        circleId: null,
      },
    });
  });
  it("treats missing fields as blank", () => {
    expect(parsePersonInput({ ...person, lastName: null, year: undefined }, today).ok).toBe(true);
  });
  it("rejects dates in the future and over-long names", () => {
    expect(parsePersonInput({ ...person, day: "11", month: "12", year: "2026" }, today))
      .toEqual({ ok: false, error: "The birthday can’t be in the future." });
    expect(parsePersonInput({ ...person, firstName: "a".repeat(LIMITS.personName + 1) }, today).ok)
      .toBe(false);
  });
});

describe("parseCircleInput", () => {
  it("takes a palette key", () => {
    expect(parseCircleInput({ name: "Family", colour: "teal", description: " " }))
      .toEqual({ ok: true, data: { name: "Family", colourKey: "teal", description: null } });
    expect(parseCircleInput({ name: "Family", colour: "#c0492f", description: null }))
      .toEqual({ ok: false, error: "Choose a colour." });
    expect(parseCircleInput({ name: "Family", colour: "coral", description: null }))
      .toEqual({ ok: false, error: "Choose a colour." });
    expect(parseCircleInput({ name: "Family", colour: "pink", description: null }))
      .toEqual({ ok: false, error: "Choose a colour." });
  });
});

describe("database mappers", () => {
  it("round-trips a person between row and record", () => {
    const row = {
      id: 7,
      first_name: "Ada",
      surname: "Lovelace",
      birth_day: 10,
      birth_month: 12,
      birth_year: 1815,
      circle_id: 3,
      gift_notes: "Books",
      remind_week_before: null,
      remind_day_before: false,
      remind_on_the_day: null,
    };
    const record = toPerson(row);
    expect(record).toMatchObject({ firstName: "Ada", birthMonth: 12, giftNotes: "Books" });
    expect(record.reminders).toEqual({ week_before: null, day_before: false, on_the_day: null });
    expect(toPersonColumns(record)).toEqual({
      first_name: "Ada",
      surname: "Lovelace",
      birth_day: 10,
      birth_month: 12,
      birth_year: 1815,
      circle_id: 3,
    });
  });
});
