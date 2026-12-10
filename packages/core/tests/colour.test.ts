import { describe, expect, it } from "vitest";
import { compareColours } from "../src/colour";
import { circleColours, colours } from "../src/tokens";

describe("compareColours", () => {
  it("uses dark text on the pastel circle colours", () => {
    for (const colour of Object.values(circleColours)) {
      expect(compareColours(colour)).toBe("dark");
    }
  });
  it("uses light text on dark backgrounds", () => {
    expect(compareColours(colours.ink)).toBe("light");
    expect(compareColours("#000000")).toBe("light");
  });
});
