import { validateBirthDate } from "@/lib/utils/birthdayUtils";
import { getIsoDateInTimeZone, parseIsoDate } from "@/lib/utils/dateUtils";

// The latest calendar date anywhere on Earth (UTC+14). Used as "today" when
// checking that a birth date isn't in the future, so a user in any time zone
// can save today's date.
const getLatestToday = () =>
  parseIsoDate(getIsoDateInTimeZone("Pacific/Kiritimati", new Date()));

export const parseFormDataCircle = (formData: FormData) => {
  const nameValue = formData.get("name");
  if (typeof nameValue !== "string" || nameValue.trim() === "") {
    throw new Error("Name must be a string");
  }
  const name = nameValue.trim();

  const colourValue = formData.get("colour");
  if (typeof colourValue !== "string" || colourValue.trim() === "") {
    throw new Error("Colour must be a recognised colour or hexcode");
  }

  const colour = colourValue.trim();

  const descriptionValue = formData.get("description");

  const description =
    typeof descriptionValue === "string" && descriptionValue.trim() !== ""
      ? descriptionValue.trim()
      : null;

  return { name, colour, description };
};

export const parsePersonFormData = (formData: FormData) => {
  const firstNameValue = formData.get("firstName");
  if (typeof firstNameValue !== "string" || firstNameValue.trim() === "") {
    throw new Error("First name is required");
  }
  const firstName = firstNameValue.trim();
  const surnameValue = formData.get("lastName");
  const surname =
    typeof surnameValue === "string" && surnameValue.trim() !== ""
      ? surnameValue.trim()
      : null;

  const birthDay = Number(formData.get("day"));
  const birthMonth = Number(formData.get("month"));
  const yearValue = formData.get("year");
  const birthYear =
    typeof yearValue === "string" && yearValue.trim() !== ""
      ? Number(yearValue.trim())
      : null;

  const dateError = validateBirthDate(
    { day: birthDay, month: birthMonth, year: birthYear },
    getLatestToday(),
  );
  if (dateError) throw new Error(dateError);

  const circleIdValue = formData.get("circleId");

  const circleId =
    typeof circleIdValue === "string" && circleIdValue !== ""
      ? Number(circleIdValue)
      : null;

  if (circleId !== null && (!Number.isInteger(circleId) || circleId < 1)) {
    throw new Error("Invalid circle");
  }

  const giftNotesValue = formData.get("giftNotes");

  const giftNotes =
    typeof giftNotesValue === "string" && giftNotesValue.trim() !== ""
      ? giftNotesValue.trim()
      : null;

  return {
    firstName,
    surname,
    birthDay,
    birthMonth,
    birthYear,
    circleId,
    giftNotes,
  };
};
