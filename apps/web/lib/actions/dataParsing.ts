import {
  parseCircleInput,
  parseGiftNotes,
  parsePersonInput,
} from "@confetti/core/validation/records";

// Reads the birthday and circle forms' FormData and validates it with the
// shared rules in @confetti/core (also used by the mobile app).

export { isValidId, parseGiftNotes } from "@confetti/core/validation/records";

export const parsePersonFormData = (formData: FormData) =>
  parsePersonInput({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    day: formData.get("day"),
    month: formData.get("month"),
    year: formData.get("year"),
    circleId: formData.get("circleId"),
  });

// Gift notes are only part of the Add birthday form; after that they're
// edited on the profile (updateGiftNotes).
export const parseNewPersonFormData = (formData: FormData) => {
  const person = parsePersonFormData(formData);
  if (!person.ok) return person;
  const giftNotes = parseGiftNotes(formData.get("giftNotes"));
  if (!giftNotes.ok) return giftNotes;
  return { ok: true as const, data: { ...person.data, giftNotes: giftNotes.data } };
};

export const parseCircleFormData = (formData: FormData) =>
  parseCircleInput({
    name: formData.get("name"),
    colour: formData.get("colour"),
    description: formData.get("description"),
  });
