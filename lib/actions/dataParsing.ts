import { validateBirthDate } from "@/lib/utils/birthdayUtils";
import { getIsoDateInTimeZone, parseIsoDate } from "@/lib/utils/dateUtils";

// Form parsing for the birthday and circle Server Actions. The limits match
// the CHECK constraints in
// supabase/migrations/20261210120000_people_circles_checks.sql.

export const LIMITS = {
  personName: 60,
  giftNotes: 2000,
  circleName: 40,
  circleDescription: 200,
} as const;

export type Parsed<T> = { ok: true; data: T } | { ok: false; error: string };

const fail = (error: string): Parsed<never> => ({ ok: false, error });

// Trimmed text, or null when missing or blank.
const readText = (formData: FormData, name: string) => {
  const value = formData.get(name);
  return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
};

// The latest calendar date anywhere on Earth (UTC+14). Used as "today" when
// checking that a birth date isn't in the future, so a user in any time zone
// can save today's date.
const getLatestToday = () =>
  parseIsoDate(getIsoDateInTimeZone("Pacific/Kiritimati", new Date()));

export const parseGiftNotes = (value: unknown): Parsed<string | null> => {
  if (value !== null && typeof value !== "string") return fail("Invalid gift notes.");
  const notes = value?.trim() ? value.trim() : null;
  if (notes && notes.length > LIMITS.giftNotes) {
    return fail(`Gift notes can be up to ${LIMITS.giftNotes} characters.`);
  }
  return { ok: true, data: notes };
};

export const parsePersonFormData = (formData: FormData) => {
  const firstName = readText(formData, "firstName");
  if (!firstName) return fail("Enter a first name.");
  const surname = readText(formData, "lastName");
  if (
    firstName.length > LIMITS.personName ||
    (surname && surname.length > LIMITS.personName)
  ) {
    return fail(`Names can be up to ${LIMITS.personName} characters.`);
  }

  const birthDay = Number(formData.get("day"));
  const birthMonth = Number(formData.get("month"));
  const yearText = readText(formData, "year");
  const birthYear = yearText === null ? null : Number(yearText);
  const dateError = validateBirthDate(
    { day: birthDay, month: birthMonth, year: birthYear },
    getLatestToday(),
  );
  if (dateError) return fail(dateError);

  const circleIdText = readText(formData, "circleId");
  const circleId = circleIdText === null ? null : Number(circleIdText);
  if (circleId !== null && (!Number.isInteger(circleId) || circleId < 1)) {
    return fail("Choose a circle from the list.");
  }

  const result = {
    firstName,
    surname,
    birthDay,
    birthMonth,
    birthYear: birthYear as number | null,
    circleId,
  };
  return { ok: true as const, data: result };
};

// Gift notes are only part of the Add birthday form; after that they're
// edited on the profile (updateGiftNotes).
export const parseNewPersonFormData = (formData: FormData) => {
  const person = parsePersonFormData(formData);
  if (!person.ok) return person;
  const giftNotes = parseGiftNotes(formData.get("giftNotes"));
  if (!giftNotes.ok) return giftNotes;
  return { ok: true as const, data: { ...person.data, giftNotes: giftNotes.data } };
};

const HEX_COLOUR = /^#[0-9a-f]{6}$/i;

export const parseCircleFormData = (formData: FormData) => {
  const name = readText(formData, "name");
  if (!name) return fail("Enter a name for the circle.");
  if (name.length > LIMITS.circleName) {
    return fail(`Circle names can be up to ${LIMITS.circleName} characters.`);
  }

  const colour = readText(formData, "colour");
  if (!colour || !HEX_COLOUR.test(colour)) return fail("Choose a colour.");

  const description = readText(formData, "description");
  if (description && description.length > LIMITS.circleDescription) {
    return fail(
      `Descriptions can be up to ${LIMITS.circleDescription} characters.`,
    );
  }

  return {
    ok: true as const,
    data: { name, colour: colour.toLowerCase(), description },
  };
};

export const isValidId = (id: unknown): id is number =>
  typeof id === "number" && Number.isInteger(id) && id > 0;
