import { cache } from "react";
import type { Person } from "../data/people";
import { createClient } from "../supabase/server";

// cache(): the layout and the page share one query per request.
export const getPeople = cache(async () => {
  const supabase = await createClient();
  const { data: people, error } = await supabase
    .from("people")
    .select("id, first_name, surname, birth_month, birth_day, birth_year, circle_id, gift_notes")
    .order("first_name");

  if (error) {
    throw new Error(`Failed to fetch people: ${error.message}`);
  }
  return people.map((person): Person => ({
    id: person.id,
    firstName: person.first_name,
    surname: person.surname,
    birthMonth: person.birth_month,
    birthDay: person.birth_day,
    birthYear: person.birth_year,
    circleId: person.circle_id,
    giftNotes: person.gift_notes,
  }));
});
