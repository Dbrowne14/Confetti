"use client";

import { useState } from "react";
import type { Person } from "@confetti/core/types";
import type { Circle } from "@confetti/core/types";
import { UpcomingSearch } from "./UpcomingSearch";
import { UpcomingDisplay } from "./UpcomingDisplay";

// Every birthday in date order. Typing in the search field swaps the list
// for the people whose name matches (the mobile app's Upcoming search).
export const Upcoming = ({
  circles,
  people,
}: {
  circles: Circle[];
  people: Person[];
}) => {
  const [query, setQuery] = useState("");

  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <h1 className="font-serif text-4xl leading-tight font-medium tracking-tight text-confetti-ink sm:text-[2.75rem]">
        Upcoming
      </h1>
      <UpcomingSearch query={query} onChange={setQuery} />
      <UpcomingDisplay people={people} circles={circles} query={query} />
    </div>
  );
};
