import { describe, expect, it } from "vitest";
import { formatDayMonth, formatLongDate, getWeekdayName, parseIsoDate, toIsoDate } from "../src/dates";
import { describeDatabaseError, DUPLICATE_CIRCLE } from "../src/errors";

describe("date labels", () => {
  it("names days and months without locale data", () => {
    const date = new Date(2026, 9, 22); // Thursday 22 October 2026
    expect(getWeekdayName(date)).toBe("Thursday");
    expect(formatDayMonth(date)).toBe("22 October");
    expect(formatLongDate(date)).toBe("Thursday 22 October");
    expect(getWeekdayName(new Date(2026, 9, 25))).toBe("Sunday");
  });
  it("round-trips ISO dates", () => {
    expect(toIsoDate(new Date(2027, 0, 5))).toBe("2027-01-05");
    expect(toIsoDate(parseIsoDate("2028-02-29"))).toBe("2028-02-29");
  });
});

describe("describeDatabaseError", () => {
  it("maps constraint errors to friendly messages", () => {
    expect(describeDatabaseError("23505", { duplicate: DUPLICATE_CIRCLE })).toBe(DUPLICATE_CIRCLE);
    expect(describeDatabaseError("23505")).toBeNull();
    expect(describeDatabaseError("23503", { foreignKey: "Gone." })).toBe("Gone.");
    expect(describeDatabaseError("23514")).toMatch(/aren’t valid/);
    expect(describeDatabaseError("42501")).toBeNull();
  });
});
