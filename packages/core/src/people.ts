import type { Person } from "./types";

export const initialsRetrieval = (person: Person) => {
  const { surname, firstName } = person;
  const initials = surname ? firstName[0] + surname[0] : firstName[0];
  return initials.toUpperCase();
};
