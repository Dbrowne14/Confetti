// Finding people by name (mobile Upcoming search).
import type { Person } from "./types";

export const getFullName = (person: Pick<Person, "firstName" | "surname">) =>
  [person.firstName, person.surname].filter(Boolean).join(" ");

const normalise = (text: string) => text.toLocaleLowerCase();

// Case-insensitive substring match on the first name, the surname or the
// full name ("ann sm" finds Ann Smith). An empty query matches no one.
export const matchesPerson = (person: Person, query: string) => {
  const q = normalise(query.trim());
  if (!q) return false;
  return [person.firstName, person.surname ?? "", getFullName(person)].some((text) =>
    normalise(text).includes(q),
  );
};

export const searchPeople = (people: Person[], query: string) =>
  people.filter((person) => matchesPerson(person, query));

// `text` split into runs, marking every case-insensitive match of `query`,
// so the matched characters can be highlighted.
export const splitMatches = (text: string, query: string) => {
  const q = normalise(query.trim());
  const runs: { text: string; match: boolean }[] = [];
  if (!q) return [{ text, match: false }];
  const lower = normalise(text);
  let from = 0;
  for (let at = lower.indexOf(q); at !== -1; at = lower.indexOf(q, at + q.length)) {
    if (at > from) runs.push({ text: text.slice(from, at), match: false });
    runs.push({ text: text.slice(at, at + q.length), match: true });
    from = at + q.length;
  }
  if (from < text.length) runs.push({ text: text.slice(from), match: false });
  return runs;
};
