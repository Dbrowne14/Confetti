'use client'
import { useState } from "react";
import { CIRCLE_PALETTE } from "@confetti/core/palette";
import { FormSection } from "@/components/ui/FormSection";

// The five circle colours as a radio group. `initialColour` is only read on
// mount; the parent remounts this (via `key`) to show a different circle.
// Undefined means no colour has been picked yet, so nothing is submitted and
// the form asks for one.
export const CircleColour = ({ initialColour }: { initialColour?: string }) => {
  const [colour, setColour] = useState(initialColour ?? "");
  return (
    <FormSection label="Colour">
      <fieldset>
        <legend className="sr-only">Circle colour</legend>
        <p className="mb-3 text-xs text-confetti-muted">
          Marks this circle&apos;s birthdays on the calendar
        </p>
        <div className="flex flex-wrap gap-3">
          {CIRCLE_PALETTE.map((entry) => {
            const isSelected = colour === entry.colour;
            return (
              <label
                key={entry.colour}
                className="relative flex size-11 cursor-pointer items-center justify-center rounded-full has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-confetti-ink"
              >
                <input
                  type="radio"
                  name="colour"
                  value={entry.colour}
                  checked={isSelected}
                  onChange={() => setColour(entry.colour)}
                  className="sr-only"
                />
                <span className="sr-only">{entry.name}</span>
                <span
                  aria-hidden
                  className={`size-10 rounded-full transition-transform hover:scale-105 ${
                    isSelected
                      ? "ring-2 ring-confetti-ink ring-offset-2 ring-offset-confetti-bg"
                      : "ring-1 ring-confetti-ink/10 ring-inset"
                  }`}
                  style={{ backgroundColor: entry.colour }}
                />
              </label>
            );
          })}
        </div>
      </fieldset>
    </FormSection>
  );
};
