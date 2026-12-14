import { describe, expect, it } from "vitest";
import {
  formatAddPeopleButton,
  formatAddPeopleDetail,
  formatMovesFrom,
  formatPeopleAdded,
  formatPersonAdded,
  getAddPeopleSections,
  getMoveSummary,
  getSharedColourNote,
  parsePersonIds,
} from "../src/addPeople";
import type { Circle, Person } from "../src/types";

const person = (overrides: Partial<Person>): Person => ({
  id: 1,
  firstName: "Ada",
  surname: null,
  birthDay: 1,
  birthMonth: 1,
  birthYear: null,
  circleId: null,
  giftNotes: null,
  reminders: { week_before: null, day_before: null, on_the_day: null },
  ...overrides,
});

const family: Circle = { id: 10, name: "family", description: null, colour: "#c0492f" };
const work: Circle = { id: 11, name: "Work", description: null, colour: "#2e4a6b" };
const uni: Circle = { id: 12, name: "Uni", description: null, colour: "#e0a33c" };
const circles = [family, work, uni];
const today = new Date(2026, 11, 10);

const people = [
  person({ id: 1, firstName: "Tess", birthDay: 11, birthMonth: 12 }),
  person({ id: 2, firstName: "Leo", birthDay: 29, birthMonth: 2 }),
  person({ id: 3, firstName: "Dave", surname: "David", birthDay: 1, birthMonth: 1, circleId: 10 }),
  person({ id: 4, firstName: "Ann", birthDay: 3, birthMonth: 3, circleId: 10 }),
  person({ id: 5, firstName: "Bea", birthDay: 2, birthMonth: 1, circleId: 11 }),
  person({ id: 6, firstName: "Uma", birthDay: 20, birthMonth: 12, circleId: 12 }),
];

const names = (rows: { birthday: { person: Person } }[]) =>
  rows.map((row) => row.birthday.person.firstName);

describe("add people sections", () => {
  it("orders Uncategorised, other circles, then Already in", () => {
    const sections = getAddPeopleSections(people, circles, uni, "", today);
    expect(sections.map((s) => s.label)).toEqual([
      "Uncategorised · 2",
      "family · 2",
      "Work · 1",
      "Already in Uni",
    ]);
    expect(sections.map((s) => s.alreadyIn)).toEqual([false, false, false, true]);
  });

  it("sorts each section by next birthday", () => {
    const [uncategorised, fam] = getAddPeopleSections(people, circles, uni, "", today);
    expect(names(uncategorised!.rows)).toEqual(["Tess", "Leo"]);
    expect(names(fam!.rows)).toEqual(["Dave", "Ann"]);
  });

  it("gives each row the person's current circle", () => {
    const sections = getAddPeopleSections(people, circles, uni, "", today);
    expect(sections[0]!.rows[0]!.circle).toBeUndefined();
    expect(sections[1]!.rows[0]!.circle).toBe(family);
  });

  it("searches first names and surnames, case-insensitively", () => {
    const sections = getAddPeopleSections(people, circles, uni, "DAV", today);
    expect(sections.map((s) => s.label)).toEqual(["family · 1"]);
    expect(names(sections[0]!.rows)).toEqual(["Dave"]);
  });

  it("leaves out empty sections, including Already in", () => {
    const sections = getAddPeopleSections(people, circles, work, "tess", today);
    expect(sections.map((s) => s.label)).toEqual(["Uncategorised · 1"]);
  });

  it("is empty when there's no one", () => {
    expect(getAddPeopleSections([], circles, uni, "", today)).toEqual([]);
  });
});

describe("add people wording", () => {
  const rowsFor = (ids: number[]) =>
    getAddPeopleSections(people, circles, uni, "", today)
      .flatMap((s) => s.rows)
      .filter((row) => ids.includes(row.birthday.person.id));

  it("summarises nobody moving as null", () => {
    expect(getMoveSummary(rowsFor([1, 2]), uni)).toBeNull();
  });
  it("names one person moving", () => {
    expect(getMoveSummary(rowsFor([1, 3]), uni)).toBe("Dave David will move from family to Uni");
  });
  it("counts several people moving", () => {
    expect(getMoveSummary(rowsFor([3, 5]), uni)).toBe("2 people will move to Uni");
  });
  it("shows the birthday as entered, then the circle", () => {
    const [uncategorised, fam] = getAddPeopleSections(people, circles, uni, "", today);
    expect(uncategorised!.rows.map(formatAddPeopleDetail)).toEqual(["11 Dec", "29 Feb"]);
    expect(formatAddPeopleDetail(fam!.rows[0]!)).toBe("1 Jan · family");
  });
  it("says where someone moves from", () => {
    expect(formatMovesFrom(family)).toBe("Moves from family");
  });
  it("counts on the button", () => {
    expect(formatAddPeopleButton(0)).toBe("Add people");
    expect(formatAddPeopleButton(1)).toBe("Add 1 person");
    expect(formatAddPeopleButton(3)).toBe("Add 3 people");
  });
  it("confirms in the toast", () => {
    expect(formatPeopleAdded(1, uni)).toBe("1 person added to Uni");
    expect(formatPeopleAdded(3, uni)).toBe("3 people added to Uni");
    expect(formatPersonAdded(" Sam ", uni)).toBe("Sam added to Uni");
  });
});

describe("shared colour note", () => {
  it("is null for an unused colour or none picked", () => {
    expect(getSharedColourNote("#bfa8e8", circles)).toBeNull();
    expect(getSharedColourNote("", circles)).toBeNull();
  });
  it("names the one circle using it", () => {
    expect(getSharedColourNote("#c0492f", circles)).toBe("Red is also used by family.");
  });
  it("counts several circles, including older colours shown as the nearest", () => {
    const older: Circle = { id: 13, name: "Old", description: null, colour: "#d04030" };
    expect(getSharedColourNote("#c0492f", [...circles, older])).toBe(
      "Red is also used by 2 circles.",
    );
  });
});

describe("person ids to move", () => {
  it("accepts and de-duplicates valid ids", () => {
    expect(parsePersonIds([3, 1, 3])).toEqual([3, 1]);
  });
  it("rejects empty, invalid or non-array input", () => {
    expect(parsePersonIds([])).toBeNull();
    expect(parsePersonIds([1, 0])).toBeNull();
    expect(parsePersonIds([1, "2"])).toBeNull();
    expect(parsePersonIds([1.5])).toBeNull();
    expect(parsePersonIds("1,2")).toBeNull();
  });
});
