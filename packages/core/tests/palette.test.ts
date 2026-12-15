import { describe, expect, it } from "vitest";
import { compareColours } from "../src/colour";
import { toCircle } from "../src/database";
import { isColourClash } from "../src/errors";
import {
  CIRCLE_COLOUR_KEYS,
  CIRCLE_PALETTE,
  countFreeColours,
  formatColourClash,
  formatFreeColours,
  getAvailableColours,
  getCircleTint,
  getColourClashes,
  getDiscText,
  getPaletteColour,
  isCircleColourKey,
  planColourSave,
  resolveCircleColour,
  validateCircleColour,
  type CircleColourKey,
} from "../src/palette";
import { toCircleColumns } from "../src/validation/records";
import { colours } from "../src/tokens";
import type { Circle } from "../src/types";

const circle = (
  id: number,
  name: string,
  colourKey: CircleColourKey,
  needsColour = false,
): Circle => ({
  id,
  name,
  description: null,
  colourKey,
  colour: getPaletteColour(colourKey).colour,
  needsColour,
});

describe("the ten colours", () => {
  it("are in the agreed order, with unique keys and colours", () => {
    expect(CIRCLE_PALETTE.map((entry) => entry.key)).toEqual([
      "red", "amber", "olive", "sage", "teal", "sky", "navy", "lavender", "plum", "rose",
    ]);
    expect(new Set(CIRCLE_PALETTE.map((entry) => entry.colour)).size).toBe(10);
    expect(CIRCLE_COLOUR_KEYS).toHaveLength(10);
  });

  it("never include coral", () => {
    expect(CIRCLE_PALETTE.some((entry) => entry.colour === colours.coral)).toBe(false);
  });

  it("recognise keys only", () => {
    expect(isCircleColourKey("teal")).toBe(true);
    expect(isCircleColourKey("coral")).toBe(false);
    expect(isCircleColourKey("#2a7b78")).toBe(false);
    expect(isCircleColourKey(null)).toBe(false);
  });

  it("put cream text on the four dark colours and ink on the rest", () => {
    const cream = CIRCLE_PALETTE.filter((entry) => entry.discText === colours.raised);
    expect(cream.map((entry) => entry.key)).toEqual(["red", "teal", "navy", "plum"]);
    // The contrast check used elsewhere agrees.
    for (const entry of CIRCLE_PALETTE) {
      expect(compareColours(entry.colour)).toBe(entry.discText === colours.ink ? "dark" : "light");
    }
  });

  it("give each colour its tint and disc text", () => {
    expect(getCircleTint("#2A7B78")).toBe("#bedad6");
    expect(getDiscText("#e68fab")).toBe(colours.ink);
  });
});

describe("stored circles", () => {
  it("are shown in their key's colour", () => {
    const shown = toCircle({
      id: 1, name: "Uni", description: null, colour: "#2e4a6b", colour_key: "teal", needs_colour: false,
    });
    expect(shown).toMatchObject({ colourKey: "teal", colour: "#2a7b78", needsColour: false });
  });

  it("fall back to the hex for rows saved before keys existed", () => {
    expect(resolveCircleColour(null, "#BFA8E8").key).toBe("lavender");
    expect(resolveCircleColour("nonsense", "#000000").key).toBe("navy");
  });

  it("are saved with the key and its matching hex", () => {
    expect(toCircleColumns({ name: "Work", colourKey: "olive", description: null })).toEqual({
      name: "Work", description: null, colour_key: "olive", colour: "#8f8a35",
    });
  });
});

describe("one colour per circle", () => {
  const family = circle(1, "family", "red");
  const uni = circle(2, "Uni", "amber");
  const test = circle(3, "Test For Web", "lavender");
  const clash = circle(4, "Old Uni", "lavender", true);
  const circles = [family, uni, test, clash];

  it("marks colours available or taken, naming the owner", () => {
    const colours = getAvailableColours(circles);
    expect(colours.find((c) => c.key === "red")).toMatchObject({ status: "taken", takenBy: "family" });
    expect(colours.find((c) => c.key === "teal")?.status).toBe("available");
    expect(countFreeColours(circles)).toBe(7);
    expect(formatFreeColours(7)).toBe("7 of 10 free");
  });

  it("marks the edited circle's own colour current", () => {
    const colours = getAvailableColours(circles, uni.id);
    expect(colours.find((c) => c.key === "amber")?.status).toBe("current");
    expect(validateCircleColour("amber", circles, uni.id)).toBeNull();
  });

  it("lets a flagged circle's colour be picked: it doesn't hold it", () => {
    const shared = [circle(1, "A", "sky", true)];
    expect(getAvailableColours(shared).find((c) => c.key === "sky")?.status).toBe("available");
    // The flagged circle's own colour is free, but taken here by Test For Web.
    expect(validateCircleColour("lavender", circles, clash.id)).toBe(
      "Lavender is already used by Test For Web.",
    );
  });

  it("refuses a taken colour", () => {
    expect(validateCircleColour("red", circles)).toBe("Red is already used by family.");
    expect(validateCircleColour("red", circles, uni.id)).toBe("Red is already used by family.");
    expect(validateCircleColour("teal", circles)).toBeNull();
  });

  it("has nothing free when all ten are used", () => {
    const all = CIRCLE_COLOUR_KEYS.map((key, i) => circle(i + 1, `C${i}`, key));
    expect(countFreeColours(all)).toBe(0);
    expect(getAvailableColours(all).every((c) => c.status === "taken")).toBe(true);
    // Editing one: only its own colour is pickable.
    expect(getAvailableColours(all, 3).filter((c) => c.status !== "taken")).toHaveLength(1);
  });
});

describe("clashes from before", () => {
  it("names the circle that kept the colour", () => {
    const circles = [circle(1, "Test For Web", "lavender"), circle(2, "Uni", "lavender", true)];
    const [clash] = getColourClashes(circles);
    expect(formatColourClash(clash, 8)).toEqual({
      title: "Two circles share Lavender",
      body: "Test For Web and Uni look the same on your calendar. Pick a new colour for one.",
      action: "Choose a colour for Uni",
    });
  });

  it("has no action when no colour is free", () => {
    const [clash] = getColourClashes([circle(11, "Extra", "red", true)]);
    expect(formatColourClash(clash, 0).action).toBeNull();
    expect(clash.sharedWith).toBeNull();
  });

  it("is empty when nothing is flagged", () => {
    expect(getColourClashes([circle(1, "A", "red")])).toEqual([]);
  });
});

describe("database colour clash", () => {
  it("is recognised by the unique index name", () => {
    expect(
      isColourClash({ message: 'duplicate key value violates unique constraint "circles_user_colour_unique"' }),
    ).toBe(true);
    expect(isColourClash({ message: 'duplicate key value violates unique constraint "circles_user_id_name_key"' })).toBe(false);
    expect(isColourClash(null)).toBe(false);
  });
});

describe("planning a colour save", () => {
  const holder = circle(1, "Test For Web", "lavender");
  const flagged = circle(2, "Uni", "lavender", true);

  it("checks a new circle's colour", () => {
    expect(planColourSave("lavender", [holder, flagged])).toEqual({
      error: "Lavender is already used by Test For Web.",
      claim: false,
    });
    expect(planColourSave("teal", [holder, flagged])).toEqual({ error: null, claim: false });
  });

  it("lets a circle keep its colour on rename, even while flagged", () => {
    expect(planColourSave("lavender", [holder, flagged], holder)).toEqual({ error: null, claim: false });
    expect(planColourSave("lavender", [holder, flagged], flagged)).toEqual({ error: null, claim: false });
  });

  it("claims a flagged circle's colour once it's free", () => {
    const moved = circle(1, "Test For Web", "teal");
    expect(planColourSave("lavender", [moved, flagged], flagged)).toEqual({ error: null, claim: true });
  });

  it("checks a different colour while editing", () => {
    expect(planColourSave("lavender", [holder, circle(3, "Work", "red")], circle(3, "Work", "red"))).toEqual({
      error: "Lavender is already used by Test For Web.",
      claim: false,
    });
  });
});
