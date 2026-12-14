// SAMPLE DATA for the dev-only design preview (src/app/design.tsx). Never
// shown in the real screens; real data arrives with Phase 6.
import { CIRCLE_PALETTE } from "@confetti/core/palette";
import type { Circle, Person } from "@confetti/core/types";

export const sampleCircles: Circle[] = [
  { id: 1, name: "Family", description: null, colour: CIRCLE_PALETTE[4].colour },
  { id: 2, name: "Chicago friends", description: null, colour: CIRCLE_PALETTE[1].colour },
  { id: 3, name: "MBA friends", description: null, colour: CIRCLE_PALETTE[0].colour },
];

const person = (p: Partial<Person> & Pick<Person, "id" | "firstName">): Person => ({
  surname: null,
  birthDay: 1,
  birthMonth: 1,
  birthYear: null,
  circleId: null,
  giftNotes: null,
  reminders: { week_before: null, day_before: null, on_the_day: null },
  ...p,
});

export const samplePeople: Person[] = [
  person({ id: 1, firstName: "Shreya", surname: "Kemper", birthDay: 22, birthMonth: 10, birthYear: 1995, circleId: 2 }),
  person({ id: 2, firstName: "Samy", birthDay: 27, birthMonth: 10, birthYear: 1992, circleId: 1 }),
  person({ id: 3, firstName: "Nicole", surname: "Kajzer", birthDay: 29, birthMonth: 2, circleId: 3 }),
  person({ id: 4, firstName: "Jonah", surname: "Weiss", birthDay: 29, birthMonth: 12 }),
];
