// Validation for birthdays (people) and circles, shared by the web Server
// Actions and the mobile forms. Inputs are the raw form values (strings, or
// null when a field is missing); results are ready-to-save records or a
// user-facing message. The limits match the CHECK constraints in
// supabase/migrations/20261210120000_people_circles_checks.sql, which stay
// the final word.

import { validateBirthDate } from "../birthdays";
import { getIsoDateInTimeZone, parseIsoDate } from "../dates";
import type { PersonDetails } from "../database";
import { getPaletteColour, isCircleColourKey, type CircleColourKey } from "../palette";

export const LIMITS = {
  personName: 60,
  giftNotes: 2000,
  circleName: 40,
  circleDescription: 200,
} as const;

export type Parsed<T> = { ok: true; data: T } | { ok: false; error: string };

const fail = (error: string): Parsed<never> => ({ ok: false, error });

// Trimmed text, or null when missing, blank or not a string.
const readText = (value: unknown) =>
  typeof value === "string" && value.trim() !== "" ? value.trim() : null;

// The latest calendar date anywhere on Earth (UTC+14). Used as "today" when
// checking that a birth date isn't in the future, so a user in any time zone
// can save today's date.
export const getLatestToday = (now: Date = new Date()) =>
  parseIsoDate(getIsoDateInTimeZone("Pacific/Kiritimati", now));

export const parseGiftNotes = (value: unknown): Parsed<string | null> => {
  if (value !== null && typeof value !== "string") return fail("Invalid gift notes.");
  const notes = value?.trim() ? value.trim() : null;
  if (notes && notes.length > LIMITS.giftNotes) {
    return fail(`Gift notes can be up to ${LIMITS.giftNotes} characters.`);
  }
  return { ok: true, data: notes };
};

// Raw values from a birthday form. Day, month and year are the strings the
// pickers and year field hold; a blank year or circle means "none".
export type PersonInput = {
  firstName: unknown;
  lastName: unknown;
  day: unknown;
  month: unknown;
  year: unknown;
  circleId: unknown;
};

export const parsePersonInput = (
  input: PersonInput,
  today: Date = getLatestToday(),
): Parsed<PersonDetails> => {
  const firstName = readText(input.firstName);
  if (!firstName) return fail("Enter a first name.");
  const surname = readText(input.lastName);
  if (
    firstName.length > LIMITS.personName ||
    (surname && surname.length > LIMITS.personName)
  ) {
    return fail(`Names can be up to ${LIMITS.personName} characters.`);
  }

  const birthDay = Number(input.day);
  const birthMonth = Number(input.month);
  const yearText = readText(input.year);
  const birthYear = yearText === null ? null : Number(yearText);
  const dateError = validateBirthDate(
    { day: birthDay, month: birthMonth, year: birthYear },
    today,
  );
  if (dateError) return fail(dateError);

  const circleIdText = readText(input.circleId);
  const circleId = circleIdText === null ? null : Number(circleIdText);
  if (circleId !== null && (!Number.isInteger(circleId) || circleId < 1)) {
    return fail("Choose a circle from the list.");
  }

  return {
    ok: true,
    data: { firstName, surname, birthDay, birthMonth, birthYear, circleId },
  };
};

// `colour` is a palette key ("teal"), as the pickers send it.
export type CircleInput = { name: unknown; colour: unknown; description: unknown };

export type CircleDetails = {
  name: string;
  colourKey: CircleColourKey;
  description: string | null;
};

export const parseCircleInput = (input: CircleInput): Parsed<CircleDetails> => {
  const name = readText(input.name);
  if (!name) return fail("Enter a name for the circle.");
  if (name.length > LIMITS.circleName) {
    return fail(`Circle names can be up to ${LIMITS.circleName} characters.`);
  }

  const colourKey = readText(input.colour);
  if (!isCircleColourKey(colourKey)) return fail("Choose a colour.");

  const description = readText(input.description);
  if (description && description.length > LIMITS.circleDescription) {
    return fail(
      `Descriptions can be up to ${LIMITS.circleDescription} characters.`,
    );
  }

  return { ok: true, data: { name, colourKey, description } };
};

// Circle details as columns for insert/update. The hex is sent too so it
// matches the key; the database trigger keeps them in step either way.
export const toCircleColumns = ({ name, colourKey, description }: CircleDetails) => ({
  name,
  description,
  colour_key: colourKey,
  colour: getPaletteColour(colourKey).colour,
});

export const isValidId = (id: unknown): id is number =>
  typeof id === "number" && Number.isInteger(id) && id > 0;
