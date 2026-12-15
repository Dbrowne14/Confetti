import { describe, expect, it } from "vitest";
import { formatDayLabel, getCalendarWeeks, getDayMarkers, weekdayLabels } from "../src/calendar";
import { NEUTRAL_DAY_FILL, UNCATEGORISED_COLOUR } from "../src/palette";
import type { Circle, Person } from "../src/types";

describe("getCalendarWeeks", () => {
  it("starts on Monday and covers the whole month", () => {
    // December 2026 starts on a Tuesday and ends on a Thursday.
    const weeks = getCalendarWeeks(2026, 11);
    expect(weekdayLabels[0]).toBe("Mon");
    expect(weeks).toHaveLength(5);
    expect(weeks[0][0]).toEqual(new Date(2026, 10, 30));
    expect(weeks[0][1]).toEqual(new Date(2026, 11, 1));
    expect(weeks.at(-1)?.at(-1)).toEqual(new Date(2027, 0, 3));
    expect(weeks.every((week) => week.length === 7)).toBe(true);
  });
});

describe("getCalendarWeeks with fixed weeks", () => {
  it("always returns six weeks", () => {
    expect(getCalendarWeeks(2026, 11, { fixedWeeks: true })).toHaveLength(6);
    // February 2027 starts on a Monday and fills exactly four weeks.
    const february = getCalendarWeeks(2027, 1, { fixedWeeks: true });
    expect(february).toHaveLength(6);
    expect(february[0][0]).toEqual(new Date(2027, 1, 1));
    expect(february[5][6]).toEqual(new Date(2027, 2, 14));
  });
});

const circles: Circle[] = [
  { id: 1, name: "family", description: null, colourKey: "red", colour: "#c0492f", needsColour: false },
  { id: 2, name: "Uni", description: null, colourKey: "amber", colour: "#e0a33c", needsColour: false },
];
const person = (id: number, circleId: number | null): Person => ({
  id,
  firstName: `P${id}`,
  surname: null,
  birthDay: 22,
  birthMonth: 12,
  birthYear: null,
  circleId,
  giftNotes: null,
  reminders: { week_before: null, day_before: null, on_the_day: null },
});

describe("getDayMarkers", () => {
  it("has nothing without birthdays", () => {
    expect(getDayMarkers([], circles)).toEqual({ fill: null, isOwnBirthday: false, dots: [], count: 0, circleNames: [] });
  });
  it("uses the circle's tint when everyone shares it", () => {
    const markers = getDayMarkers([person(1, 1), person(2, 1)], circles);
    expect(markers.fill).toBe("#edc3b8");
    expect(markers.dots).toEqual(["#c0492f", "#c0492f"]);
  });
  it("is neutral for Uncategorised or mixed circles, dots grouped by circle", () => {
    expect(getDayMarkers([person(1, null)], circles)).toMatchObject({
      fill: NEUTRAL_DAY_FILL,
      dots: [UNCATEGORISED_COLOUR.dot],
      circleNames: ["Uncategorised"],
    });
    const mixed = getDayMarkers([person(1, null), person(2, 1), person(3, 2)], circles);
    expect(mixed.fill).toBe(NEUTRAL_DAY_FILL);
    expect(mixed.dots).toEqual(["#c0492f", "#e0a33c", UNCATEGORISED_COLOUR.dot]);
    expect(mixed.circleNames).toEqual(["family", "Uni", "Uncategorised"]);
  });
  it("switches to a count from four people", () => {
    const four = getDayMarkers([1, 2, 3, 4].map((id) => person(id, 2)), circles);
    expect(four).toMatchObject({ fill: "#f2d8a6", dots: [], count: 4 });
  });
  it("marks your own birthday in ink without counting you", () => {
    expect(getDayMarkers([], circles, { isOwnBirthday: true })).toMatchObject({
      fill: "#3b2419", // ink
      isOwnBirthday: true,
      dots: [],
      count: 0,
    });
    const withOthers = getDayMarkers([person(1, 1), person(2, 2)], circles, { isOwnBirthday: true });
    expect(withOthers.dots).toEqual(["#c0492f", "#e0a33c"]);
    expect(withOthers.fill).toBe("#3b2419");
    const many = getDayMarkers([1, 2, 3, 4].map((id) => person(id, 2)), circles, { isOwnBirthday: true });
    expect(many).toMatchObject({ isOwnBirthday: true, count: 4, dots: [] });
    expect(formatDayLabel(new Date(2026, 11, 19), withOthers)).toBe(
      "19 December, your birthday, 2 birthdays: family, Uni",
    );
  });
  it("describes the day without relying on colour", () => {
    const markers = getDayMarkers([person(1, 2), person(2, 1)], circles);
    expect(formatDayLabel(new Date(2026, 11, 22), markers, { isSelected: true })).toBe(
      "22 December, selected, 2 birthdays: family, Uni",
    );
    expect(formatDayLabel(new Date(2026, 11, 10), getDayMarkers([], circles), { isToday: true })).toBe(
      "10 December, today",
    );
  });
});
