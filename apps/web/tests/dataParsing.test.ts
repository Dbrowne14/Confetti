import { describe, expect, it } from "vitest";
import {
  isValidId,
  parseCircleFormData,
  parseGiftNotes,
  parseNewPersonFormData,
  parsePersonFormData,
} from "@/lib/actions/dataParsing";

const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
};

const validPerson = {
  firstName: " Ada ",
  lastName: "",
  day: "29",
  month: "2",
  year: "",
  circleId: "",
};

describe("parsePersonFormData", () => {
  it("trims names and keeps optional fields null", () => {
    const result = parsePersonFormData(form(validPerson));
    expect(result).toEqual({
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
  it("rejects a missing first name and over-long names", () => {
    expect(parsePersonFormData(form({ ...validPerson, firstName: "  " })).ok).toBe(false);
    expect(
      parsePersonFormData(form({ ...validPerson, lastName: "x".repeat(61) })).ok,
    ).toBe(false);
  });
  it("rejects impossible dates and bad years", () => {
    expect(parsePersonFormData(form({ ...validPerson, year: "2023" })).ok).toBe(false);
    expect(parsePersonFormData(form({ ...validPerson, day: "31", month: "4" })).ok).toBe(false);
    expect(parsePersonFormData(form({ ...validPerson, year: "19x0" })).ok).toBe(false);
    expect(parsePersonFormData(form({ ...validPerson, year: "3000" })).ok).toBe(false);
  });
  it("rejects a malformed circle id", () => {
    expect(parsePersonFormData(form({ ...validPerson, circleId: "abc" })).ok).toBe(false);
    expect(parsePersonFormData(form({ ...validPerson, circleId: "-1" })).ok).toBe(false);
  });
  it("adds gift notes only for new people", () => {
    const result = parseNewPersonFormData(form({ ...validPerson, giftNotes: " Books " }));
    expect(result.ok && result.data.giftNotes).toBe("Books");
  });
});

describe("parseGiftNotes", () => {
  it("trims, clears blanks and caps the length", () => {
    expect(parseGiftNotes("  Lego  ")).toEqual({ ok: true, data: "Lego" });
    expect(parseGiftNotes("   ")).toEqual({ ok: true, data: null });
    expect(parseGiftNotes("x".repeat(2001)).ok).toBe(false);
    expect(parseGiftNotes(42).ok).toBe(false);
  });
});

describe("parseCircleFormData", () => {
  it("accepts a name and a colour key", () => {
    expect(parseCircleFormData(form({ name: " Family ", colour: "amber" }))).toEqual({
      ok: true,
      data: { name: "Family", colourKey: "amber", description: null },
    });
  });
  it("requires a picked colour key and a short name", () => {
    expect(parseCircleFormData(form({ name: "Family" })).ok).toBe(false);
    expect(parseCircleFormData(form({ name: "Family", colour: "#c0492f" })).ok).toBe(false);
    expect(parseCircleFormData(form({ name: "Family", colour: "coral" })).ok).toBe(false);
    expect(parseCircleFormData(form({ name: "x".repeat(41), colour: "red" })).ok).toBe(false);
  });
});

describe("isValidId", () => {
  it("only accepts positive integers", () => {
    expect(isValidId(3)).toBe(true);
    expect(isValidId(0)).toBe(false);
    expect(isValidId(1.5)).toBe(false);
    expect(isValidId("3")).toBe(false);
  });
});
