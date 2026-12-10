import { describe, expect, it } from "vitest";
import { getCalendarWeeks, weekdayLabels } from "../src/calendar";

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
