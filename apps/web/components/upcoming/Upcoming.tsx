"use client";

import { useState } from "react";
import type { Person } from "@confetti/core/types";
import type { Circle } from "@confetti/core/types";
import { UpcomingFilter } from "./UpcomingFilter";
import { UpcomingDisplay } from "./UpcomingDisplay";

export const Upcoming = ({
  circles,
  people,
}: {
  circles: Circle[];
  people: Person[];
}) => {
  // `null` means "All circles".
  const [selectedCircle, setSelectedCircle] = useState<number | null>(null);

  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <h1 className="font-serif text-4xl leading-tight font-medium tracking-tight text-confetti-ink sm:text-[2.75rem]">
        Upcoming
      </h1>
      <UpcomingFilter
        circles={circles}
        selectedCircle={selectedCircle}
        setSelectedCircle={setSelectedCircle}
      />
      <UpcomingDisplay
        people={people}
        circles={circles}
        selectedCircle={selectedCircle}
      />
    </div>
  );
};
