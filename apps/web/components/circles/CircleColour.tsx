'use client'
import { useState } from "react";
import {
  formatEditColourNote,
  formatFreeColours,
  formatTakenHint,
  getAvailableColours,
  type CircleColourKey,
} from "@confetti/core/palette";
import type { Circle } from "@confetti/core/types";
import { FormSection } from "@/components/ui/FormSection";

// The ten circle colours as a radio group (5 × 2), submitted as `colour`
// (a key). One colour per circle: colours other circles use stay visible,
// faded and crossed through with the owner's name, and choosing one explains
// why instead of selecting it. No colour names on screen (owner decision,
// 15 Dec 2026); screen readers hear them. Editing, the circle's own colour is "Current"
// and always selectable. `editing` is only read on mount; the parent
// remounts this (via `key`) to show a different circle.
export const CircleColour = ({
  circles,
  editing,
}: {
  circles: Circle[];
  editing?: Circle;
}) => {
  const [colour, setColour] = useState<CircleColourKey | "">(editing?.colourKey ?? "");
  const [hint, setHint] = useState<string | null>(null);
  const entries = getAvailableColours(circles, editing?.id).map((entry) =>
    // A flagged circle's colour is shown as its own even while the circle
    // that kept it still holds it, so renaming it saves.
    editing && entry.key === editing.colourKey ? { ...entry, status: "current" as const } : entry,
  );
  const free = entries.filter((entry) => entry.status === "available").length;

  return (
    <FormSection
      label="Colour"
      action={
        editing ? undefined : (
          <span className="text-xs font-semibold text-confetti-muted">{formatFreeColours(free)}</span>
        )
      }
    >
      <fieldset>
        <legend className="sr-only">Circle colour</legend>
        <p className="mb-3 text-xs text-confetti-muted">
          Marks this circle&apos;s birthdays on the calendar
        </p>
        <div className="grid grid-cols-5 gap-x-2 gap-y-3">
          {entries.map((entry) => {
            const isSelected = colour === entry.key;
            const isTaken = entry.status === "taken";
            // Only what the swatch can't show: who has a taken colour, and
            // which is the circle's own. Colour names are for screen readers.
            const note = isTaken ? entry.takenBy : entry.status === "current" ? "Current" : null;
            return (
              <label
                key={entry.key}
                className={`group flex min-w-0 flex-col items-center gap-1.5 text-center ${isTaken ? "cursor-help" : "cursor-pointer"}`}
              >
                <input
                  type="radio"
                  name="colour"
                  value={entry.key}
                  checked={isSelected}
                  aria-disabled={isTaken || undefined}
                  aria-describedby={isTaken && hint ? "colour-hint" : undefined}
                  onChange={() => {
                    if (isTaken) {
                      setHint(formatTakenHint(entry.name, entry.takenBy));
                      return;
                    }
                    setColour(entry.key);
                    setHint(null);
                  }}
                  className="peer sr-only"
                />
                <span
                  aria-hidden
                  className={`relative block size-11.5 rounded-full transition-transform peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-confetti-ink ${
                    isTaken ? "opacity-32" : "group-hover:scale-105"
                  } ${
                    isSelected
                      ? "ring-2 ring-confetti-ink ring-offset-3 ring-offset-confetti-bg"
                      : "ring-1 ring-confetti-ink/10 ring-inset"
                  }`}
                  style={{ backgroundColor: entry.colour }}
                >
                  {isTaken && (
                    <svg viewBox="0 0 46 46" className="absolute inset-0 size-full">
                      <line x1="9" y1="37" x2="37" y2="9" stroke="#3b2419" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  )}
                </span>
                <span className="sr-only">
                  {isTaken
                    ? `${entry.name}, used by`
                    : entry.status === "current"
                      ? `${entry.name}, current`
                      : entry.name}
                </span>
                <span
                  aria-hidden={!isTaken || undefined}
                  className="line-clamp-2 min-h-[1lh] text-[11px] leading-tight wrap-anywhere text-confetti-muted"
                >
                  {note}
                </span>
              </label>
            );
          })}
        </div>
        {editing && (
          <p className="mt-3 text-[13px] text-confetti-muted">
            {formatEditColourNote(editing, circles)}
          </p>
        )}
        <p
          id="colour-hint"
          aria-live="polite"
          className={hint ? "mt-3 rounded-[14px] bg-confetti-neutral px-3.5 py-2.5 text-[13px] text-confetti-ink" : "sr-only"}
        >
          {hint}
        </p>
      </fieldset>
    </FormSection>
  );
};
