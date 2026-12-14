"use client";

import { sectionLabelClass } from "@/components/ui/sectionLabel";
import { useState, useTransition } from "react";
import {
  formatAddPeopleButton,
  formatAddPeopleDetail,
  formatMovesFrom,
  formatPeopleAdded,
  getAddPeopleSections,
  getMoveSummary,
  type AddPeopleRow,
} from "@confetti/core/addPeople";
import { compareColours } from "@confetti/core/colour";
import { monthNames } from "@confetti/core/dates";
import { UNCATEGORISED_COLOUR } from "@confetti/core/palette";
import { getFullName } from "@confetti/core/search";
import type { Circle, Person } from "@confetti/core/types";
import { Banner } from "@/components/auth/Banner";
import { Spinner } from "@/components/auth/Spinner";
import { DrawerFooter, primaryButton } from "@/components/ui/Drawer";
import { fieldBase } from "@/components/ui/FormSection";
import { useToday } from "@/components/layout/TodayProvider";
import { movePeopleToCircle } from "@/lib/actions/movePeopleToCircle";

// "Add to Uni": everyone already in Confetti, to tick and add to this circle
// (Uncategorised first, then other circles, then those already in it). People
// from another circle move, and the list says so first. Also step 2 of a new
// circle (`isNewCircle`), with "Skip for now". Shown in the circle drawer.
export const AddPeoplePanel = ({
  circle,
  people,
  circles,
  isNewCircle,
  onDone,
  onAdded,
}: {
  circle: Circle;
  people: Person[];
  circles: Circle[];
  isNewCircle: boolean;
  // Cancel, Skip for now, or after adding.
  onDone: () => void;
  onAdded: (message: string) => void;
}) => {
  const today = useToday();
  const [query, setQuery] = useState("");
  const [ticked, setTicked] = useState<Set<number>>(() => new Set());
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const sections = getAddPeopleSections(people, circles, circle, query, today);
  // Ticks are kept by id, so a search can hide ticked people without losing
  // them.
  const tickedRows = getAddPeopleSections(people, circles, circle, "", today)
    .filter((section) => !section.alreadyIn)
    .flatMap((section) => section.rows)
    .filter((row) => ticked.has(row.birthday.person.id));
  const summary = getMoveSummary(tickedRows, circle);
  const titleId = `add-people-${circle.id}`;

  const toggle = (personId: number) => {
    setError(null);
    setTicked((current) => {
      const next = new Set(current);
      if (next.has(personId)) next.delete(personId);
      else next.add(personId);
      return next;
    });
  };

  const add = () => {
    if (pending || tickedRows.length === 0) return;
    startTransition(async () => {
      setError(null);
      const result = await movePeopleToCircle(
        tickedRows.map((row) => row.birthday.person.id),
        circle.id,
      );
      if (!result.success) {
        setError(result.error);
        return;
      }
      onAdded(formatPeopleAdded(tickedRows.length, circle));
      onDone();
    });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col" aria-labelledby={titleId} role="group">
      <div className="grid shrink-0 grid-cols-[4.5rem_1fr_4.5rem] items-center px-5 pt-3">
        <button
          type="button"
          onClick={onDone}
          disabled={pending}
          className="-ml-2 min-h-11 cursor-pointer justify-self-start rounded-lg px-2 text-[15px] font-semibold text-confetti-coral focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <h2 id={titleId} className="truncate text-center text-base font-bold text-confetti-ink">
          Add to {circle.name}
        </h2>
      </div>
      <div className="shrink-0 px-5 pt-2 pb-3">
        <label htmlFor="add-people-search" className="sr-only">
          Search your birthdays
        </label>
        <input
          id="add-people-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search your birthdays"
          autoComplete="off"
          className={`${fieldBase} h-11 rounded-full px-4`}
        />
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-5 pt-1 pb-8">
        {error && <Banner tone="error">{error}</Banner>}
        {sections.length === 0 && (
          <p className="text-sm text-confetti-muted">
            {query.trim()
              ? `No birthdays match “${query.trim()}”.`
              : "No birthdays yet. Add someone new instead."}
          </p>
        )}
        {sections.map((section) => (
          <section key={section.key} className="flex flex-col">
            <h3 className={sectionLabelClass}>
              {section.label}
            </h3>
            <ul>
              {section.rows.map((row) => (
                <li key={row.birthday.person.id}>
                  <PickRow
                    row={row}
                    alreadyIn={section.alreadyIn}
                    checked={section.alreadyIn || ticked.has(row.birthday.person.id)}
                    disabled={pending}
                    onToggle={() => toggle(row.birthday.person.id)}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <DrawerFooter>
        <div className="flex flex-col gap-2">
          {summary && (
            <p aria-live="polite" className="text-center text-[13px] font-medium text-confetti-ink">
              {summary}
            </p>
          )}
          <button
            type="button"
            onClick={add}
            disabled={pending || tickedRows.length === 0}
            className={`${primaryButton} gap-2`}
          >
            {pending ? (
              <>
                <Spinner />
                Adding…
              </>
            ) : (
              formatAddPeopleButton(tickedRows.length)
            )}
          </button>
          {isNewCircle && (
            <button
              type="button"
              onClick={onDone}
              disabled={pending}
              className="min-h-11 cursor-pointer rounded-xl text-sm font-semibold text-confetti-muted hover:text-confetti-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink"
            >
              Skip for now
            </button>
          )}
        </div>
      </DrawerFooter>
    </div>
  );
};

// One person: disc, name, "1 Jan · family" (and "Moves from family" once
// ticked), and a checkbox. The whole row toggles.
const PickRow = ({
  row,
  alreadyIn,
  checked,
  disabled,
  onToggle,
}: {
  row: AddPeopleRow;
  alreadyIn: boolean;
  checked: boolean;
  disabled: boolean;
  onToggle: () => void;
}) => {
  const moves = checked && !alreadyIn && row.circle ? formatMovesFrom(row.circle) : null;
  return (
    <label
      className={`flex min-h-15 items-center gap-3 border-b border-confetti-line py-2 ${
        alreadyIn ? "cursor-default" : "cursor-pointer hover:bg-confetti-active/50"
      } has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-confetti-ink`}
    >
      <Disc row={row} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[15.5px] font-bold text-confetti-ink">
          {getFullName(row.birthday.person)}
        </span>
        <span className="truncate text-sm text-confetti-muted">{formatAddPeopleDetail(row)}</span>
        {moves && <span className="text-xs font-bold text-confetti-danger">{moves}</span>}
      </span>
      <input
        type="checkbox"
        checked={checked}
        disabled={alreadyIn || disabled}
        onChange={onToggle}
        className="sr-only"
      />
      <span
        aria-hidden
        className={`flex size-6 shrink-0 items-center justify-center rounded-[7px] border-[1.5px] ${
          checked
            ? alreadyIn
              ? "border-confetti-border bg-confetti-border text-confetti-muted"
              : "border-confetti-ink bg-confetti-ink text-confetti-surface"
            : "border-confetti-ink/40"
        }`}
      >
        {checked && (
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3.5 8.5l3 3 6-7" />
          </svg>
        )}
      </span>
    </label>
  );
};

// Month/day disc in the circle colour (Uncategorised: pale sand), for the
// day it's celebrated.
const Disc = ({ row }: { row: AddPeopleRow }) => {
  const { birthday, circle } = row;
  const background = circle?.colour ?? UNCATEGORISED_COLOUR.disc;
  const light = circle ? compareColours(background) === "light" : false;
  return (
    <span
      aria-hidden
      className={`flex size-10 shrink-0 flex-col items-center justify-center rounded-full ${
        light ? "text-confetti-surface" : "text-confetti-ink"
      }`}
      style={{ backgroundColor: background }}
    >
      <span className="text-[8px] leading-none font-semibold tracking-[0.12em] uppercase">
        {monthNames[birthday.date.getMonth()]?.slice(0, 3)}
      </span>
      <span className="mt-0.5 text-base leading-none font-semibold tabular-nums">
        {birthday.date.getDate()}
      </span>
    </span>
  );
};
