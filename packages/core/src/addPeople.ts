// Adding people to a circle (Phase 7.6): the tickable list of everyone
// already in Confetti, and its wording. Each person is in one circle or none,
// so adding someone from another circle moves them.
import { getUpcomingBirthdays, type UpcomingBirthday } from "./birthdays";
import { formatPeopleCount } from "./circles";
import { monthNames } from "./dates";
import { toPaletteColour } from "./palette";
import { isValidId } from "./validation/records";
import { getFullName, matchesPerson } from "./search";
import type { Circle, Person } from "./types";

export type AddPeopleRow = {
  birthday: UpcomingBirthday;
  // The person's current circle; undefined when Uncategorised.
  circle: Circle | undefined;
};

export type AddPeopleSection = {
  key: string;
  // Shown in the section-label style, e.g. "Uncategorised · 3".
  label: string;
  // The people already in the target circle: shown ticked and disabled.
  alreadyIn: boolean;
  rows: AddPeopleRow[];
};

// The list's sections, in order: Uncategorised, then each other circle (in
// the order given, as on the Circles tab), then "Already in {circle}". Each
// section is sorted by next birthday; empty sections are left out. A search
// (case-insensitive, first name or surname) narrows every section.
export const getAddPeopleSections = (
  people: Person[],
  circles: Circle[],
  target: Circle,
  query: string,
  today: Date,
): AddPeopleSection[] => {
  const shown = query.trim() ? people.filter((person) => matchesPerson(person, query)) : people;
  const upcoming = getUpcomingBirthdays(shown, today);
  const circleOf = (person: Person) => circles.find((circle) => circle.id === person.circleId);
  const rowsWhere = (keep: (circle: Circle | undefined) => boolean) =>
    upcoming
      .map((birthday) => ({ birthday, circle: circleOf(birthday.person) }))
      .filter((row) => keep(row.circle));

  const sections: AddPeopleSection[] = [
    {
      key: "uncategorised",
      label: "Uncategorised",
      alreadyIn: false,
      rows: rowsWhere((circle) => circle === undefined),
    },
    ...circles
      .filter((circle) => circle.id !== target.id)
      .map((circle) => ({
        key: `circle-${circle.id}`,
        label: circle.name,
        alreadyIn: false,
        rows: rowsWhere((c) => c?.id === circle.id),
      })),
  ]
    .filter((section) => section.rows.length > 0)
    .map((section) => ({ ...section, label: `${section.label} · ${section.rows.length}` }));

  const members = rowsWhere((circle) => circle?.id === target.id);
  if (members.length > 0) {
    sections.push({
      key: "already-in",
      label: `Already in ${target.name}`,
      alreadyIn: true,
      rows: members,
    });
  }
  return sections;
};

// The line under a name: their birthday as entered ("29 Feb", even when it's
// celebrated on the 28th), then their circle: "1 Jan · family".
export const formatAddPeopleDetail = ({ birthday, circle }: AddPeopleRow) => {
  const { birthDay, birthMonth } = birthday.person;
  const date = `${birthDay} ${monthNames[birthMonth - 1]?.slice(0, 3) ?? ""}`;
  return circle ? `${date} · ${circle.name}` : date;
};

// "Moves from family" under a ticked person who is in another circle.
export const formatMovesFrom = (circle: Circle) => `Moves from ${circle.name}`;

// The footer line when ticked people will leave another circle, or null.
export const getMoveSummary = (
  ticked: AddPeopleRow[],
  target: Circle,
): string | null => {
  const movers = ticked.filter((row) => row.circle && row.circle.id !== target.id);
  const [only] = movers;
  if (movers.length === 0 || !only?.circle) return null;
  if (movers.length === 1) {
    return `${getFullName(only.birthday.person)} will move from ${only.circle.name} to ${target.name}`;
  }
  return `${movers.length} people will move to ${target.name}`;
};

// The confirm button: "Add people" (disabled) at 0, then "Add 1 person",
// "Add 3 people".
export const formatAddPeopleButton = (count: number) =>
  count === 0 ? "Add people" : `Add ${formatPeopleCount(count)}`;

// The toast after adding from the list: "3 people added to Uni".
export const formatPeopleAdded = (count: number, circle: Circle) =>
  `${formatPeopleCount(count)} added to ${circle.name}`;

// The toast after a new birthday saved from a circle: "Sam added to Uni".
export const formatPersonAdded = (firstName: string, circle: Circle) =>
  `${firstName.trim()} added to ${circle.name}`;

// Under the colour swatches when creating a circle: "Lavender is also used
// by Test For Web." or "… by 2 circles.", or null when the colour is free.
export const getSharedColourNote = (colour: string, circles: Circle[]): string | null => {
  if (!colour) return null;
  const picked = toPaletteColour(colour);
  const users = circles.filter((circle) => toPaletteColour(circle.colour).colour === picked.colour);
  const [only] = users;
  if (!only) return null;
  const by = users.length === 1 ? only.name : `${users.length} circles`;
  return `${picked.name} is also used by ${by}.`;
};

// Most people one "add" saves at once (far more than anyone's list).
export const MAX_PEOPLE_PER_ADD = 1000;

// The ids to move, de-duplicated, or null if the list is empty, too long or
// holds anything that isn't a valid id (never trust what a client sends).
export const parsePersonIds = (ids: unknown): number[] | null => {
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > MAX_PEOPLE_PER_ADD) return null;
  if (!ids.every(isValidId)) return null;
  return [...new Set(ids)];
};
