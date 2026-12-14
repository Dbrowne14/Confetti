import { describe, expect, it } from "vitest";
import { compareColours } from "../src/colour";
import { toCircle } from "../src/database";
import {
  CIRCLE_PALETTE,
  getCircleTint,
  getHue,
  isPaletteColour,
  toPaletteColour,
} from "../src/palette";
import { circleColours } from "../src/tokens";

const nameOf = (hex: string) => toPaletteColour(hex).name;

describe("circle palette", () => {
  it("keeps palette colours, in any case", () => {
    for (const entry of CIRCLE_PALETTE) {
      expect(toPaletteColour(entry.colour.toUpperCase())).toBe(entry);
      expect(isPaletteColour(entry.colour)).toBe(true);
    }
    expect(isPaletteColour("#000000")).toBe(false);
  });

  it("maps other colours to the nearest by hue", () => {
    expect(nameOf("#800000")).toBe("Red"); // maroon
    expect(nameOf(circleColours.pink)).toBe("Red");
    expect(nameOf(circleColours.blue)).toBe("Navy");
    expect(nameOf(circleColours.purple)).toBe("Lavender");
    expect(nameOf(circleColours.yellow)).toBe("Amber");
    expect(nameOf(circleColours.green)).toBe("Sage");
    expect(nameOf("#ff8c00")).toBe("Amber"); // dark orange
    expect(nameOf("#00bcd4")).toBe("Navy"); // cyan
  });

  it("maps black, white and greys to Navy", () => {
    expect(getHue("#000000")).toBeNull();
    expect(nameOf("#000000")).toBe("Navy");
    expect(nameOf("#ffffff")).toBe("Navy");
    expect(nameOf("#808080")).toBe("Navy");
  });

  it("gives each colour its tint", () => {
    expect(getCircleTint("#c0492f")).toBe("#edc3b8");
    expect(getCircleTint("#800000")).toBe("#edc3b8");
  });

  it("shows stored circles in a palette colour", () => {
    expect(toCircle({ id: 1, name: "Old", description: null, colour: "#000000" }).colour).toBe(
      "#2e4a6b",
    );
  });

  it("picks readable text for each disc", () => {
    expect(compareColours("#c0492f")).toBe("light");
    expect(compareColours("#2e4a6b")).toBe("light");
    expect(compareColours("#bfa8e8")).toBe("dark");
    expect(compareColours("#e0a33c")).toBe("dark");
  });
});
