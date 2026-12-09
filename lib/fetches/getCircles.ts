import { cache } from "react";
import type { Circle } from "../data/circles";
import { createClient } from "../supabase/server";

// cache(): the layout and the page share one query per request.
export const getCircles = cache(async () => {
  const supabase = await createClient();
  const { data: circles, error } = await supabase
    .from("circles")
    .select("id, name, description, colour")
    .order("name");

  if (error) {
    throw new Error(`Failed to fetch circles: ${error.message}`);
  }
  return circles as Circle[];
});
