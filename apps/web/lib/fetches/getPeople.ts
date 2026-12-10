import { cache } from "react";
import { PERSON_COLUMNS, toPerson } from "@confetti/core/database";
import { createClient } from "../supabase/server";

// cache(): the layout and the page share one query per request.
export const getPeople = cache(async () => {
  const supabase = await createClient();
  const { data: people, error } = await supabase
    .from("people")
    .select(PERSON_COLUMNS)
    .order("first_name");

  if (error) {
    throw new Error(`Failed to fetch people: ${error.message}`);
  }
  return people.map(toPerson);
});
