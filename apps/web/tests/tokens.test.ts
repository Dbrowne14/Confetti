import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { circleColours, colours, shadows } from "@confetti/core/tokens";

// Tailwind reads the theme from CSS, so globals.css repeats the shared tokens.
// This keeps the two copies identical.
const css = readFileSync(
  fileURLToPath(new URL("../app/globals.css", import.meta.url)),
  "utf8",
);

const cssVariable = (name: string) =>
  css.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1].trim();

const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

describe("design tokens match globals.css", () => {
  it.each(Object.entries(colours))("colour %s", (key, value) => {
    expect(cssVariable(`color-confetti-${kebab(key)}`)).toBe(value);
  });
  it.each(Object.entries(circleColours))("circle colour %s", (key, value) => {
    expect(cssVariable(`color-circle-${key}`)).toBe(value);
  });
  it.each(Object.entries(shadows))("shadow %s", (key, value) => {
    expect(cssVariable(`shadow-${key}`)).toBe(value);
  });
});
