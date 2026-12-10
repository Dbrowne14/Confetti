import { describe, expect, it } from "vitest";
import {
  formatCooldown,
  getAccountInitials,
  getCooldownRemaining,
  pluralise,
} from "../src/account";
import {
  formatTimeZoneLabel,
  getGmtOffset,
  getTimeZoneCity,
  getTimeZoneGroups,
  isValidTimeZone,
} from "../src/timeZones";

describe("getAccountInitials", () => {
  it("uses first and last name", () => {
    expect(getAccountInitials("Nicole Kajzer", "n@example.com")).toBe("NK");
    expect(getAccountInitials("  ana  maria  lopez ", "a@x.io")).toBe("AL");
  });
  it("handles single names and missing names", () => {
    expect(getAccountInitials("Cher", "c@x.io")).toBe("C");
    expect(getAccountInitials(null, "zoe@x.io")).toBe("Z");
    expect(getAccountInitials("   ", "")).toBe("?");
  });
});

describe("cooldown", () => {
  it("formats seconds as m:ss", () => {
    expect(formatCooldown(42)).toBe("0:42");
    expect(formatCooldown(60)).toBe("1:00");
    expect(formatCooldown(-5)).toBe("0:00");
    expect(formatCooldown(4.2)).toBe("0:05");
  });
  it("computes the time left from when the email was sent", () => {
    const sentAt = 1_000_000;
    expect(getCooldownRemaining(null, sentAt, 60)).toBe(0);
    expect(getCooldownRemaining(sentAt, sentAt + 18_000, 60)).toBe(42);
    expect(getCooldownRemaining(sentAt, sentAt + 61_000, 60)).toBe(0);
  });
});

describe("pluralise", () => {
  it("picks the right form", () => {
    expect(pluralise(1, "circle", "circles")).toBe("1 circle");
    expect(pluralise(0, "circle", "circles")).toBe("0 circles");
  });
});

describe("time zones", () => {
  const winter = new Date("2026-01-15T12:00:00Z");
  const summer = new Date("2026-07-15T12:00:00Z");

  it("validates IANA names", () => {
    expect(isValidTimeZone("Europe/London")).toBe(true);
    expect(isValidTimeZone("UTC")).toBe(true);
    expect(isValidTimeZone("Mars/Olympus")).toBe(false);
    expect(isValidTimeZone("")).toBe(false);
  });
  it("formats labels like the design, with DST", () => {
    expect(formatTimeZoneLabel("Europe/London", winter)).toBe("London (GMT+0)");
    expect(formatTimeZoneLabel("Europe/London", summer)).toBe("London (GMT+1)");
    expect(getGmtOffset("Asia/Kolkata", winter)).toBe("GMT+5:30");
    expect(getTimeZoneCity("America/Argentina/Buenos_Aires")).toBe("Buenos Aires");
  });
  it("groups zones by region with UTC available", () => {
    const groups = getTimeZoneGroups(winter);
    const all = groups.flatMap((g) => g.zones.map((z) => z.value));
    expect(all).toContain("UTC");
    expect(all).toContain("Europe/London");
    expect(new Set(all).size).toBe(all.length);
    expect(all.every(isValidTimeZone)).toBe(true);
  });
  it("keeps a saved zone selectable even if it isn't canonical", () => {
    const all = getTimeZoneGroups(winter, ["Europe/Kiev", "Not/AZone"]).flatMap(
      (g) => g.zones.map((z) => z.value),
    );
    expect(all).toContain("Europe/Kiev");
    expect(all).not.toContain("Not/AZone");
  });
});

describe("time zones without Intl.supportedValuesOf (mobile engines)", () => {
  it("falls back to the built-in list", () => {
    const original = Intl.supportedValuesOf;
    // Simulate Hermes, which has no supportedValuesOf.
    Object.defineProperty(Intl, "supportedValuesOf", { value: undefined, configurable: true });
    try {
      const zones = getTimeZoneGroups(new Date(2026, 0, 15)).flatMap((g) => g.zones);
      expect(zones.length).toBeGreaterThan(400);
      expect(zones.map((z) => z.value)).toContain("Europe/London");
      expect(zones.map((z) => z.value)).toContain("America/New_York");
    } finally {
      Object.defineProperty(Intl, "supportedValuesOf", { value: original, configurable: true });
    }
  });
});
