"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Circle } from "@confetti/core/types";
import type { Person } from "@confetti/core/types";
import { BirthdayRow } from "@/components/birthday/BirthdayRow";
import { getCircleForPerson } from "@confetti/core/circles";
import { getDaysUntil } from "@confetti/core/dates";
import { getNextBirthdays, type UpcomingBirthday } from "@confetti/core/birthdays";
import { useProfile } from "../profile/ProfileProvider";
import { useToday } from "@/components/layout/TodayProvider";
import { NoBirthdays } from "@/components/birthday/NoBirthdays";
import { ArrowButton } from "@/components/ui/ArrowButton";

type NextUpProps = {
  people: Person[];
  circles: Circle[];
  hasAnyBirthdays: boolean;
  circleId: number | null;
};

const labelClass =
  "text-[9px] sm:text-[11px] font-semibold tracking-[0.16em] text-confetti-muted uppercase";

export const NextUp = ({
  people,
  circles,
  hasAnyBirthdays,
  circleId,
}: NextUpProps) => {
  const today = useToday();
  // Everyone on the soonest date. Empty when the current circle filter leaves
  // nobody to show.
  const next = getNextBirthdays(people, today);
  const first = next.at(0);
  return (
    <section className="flex flex-col gap-1 rounded-3xl bg-confetti-surface p-3 sm:gap-3 sm:p-6">
      {next.length > 1 ? (
        <NextUpCarousel birthdays={next} circles={circles} today={today} />
      ) : (
        <>
          <h2 className={`flex ${labelClass}`}>Next Up</h2>
          {first ? (
            <NextBirthdayButton birthday={first} circles={circles} today={today} />
          ) : (
            <NoBirthdays hasAnyBirthdays={hasAnyBirthdays} circleId={circleId} />
          )}
        </>
      )}
    </section>
  );
};

// Several people share the next date: one card per person, swiped with
// native scroll-snap (so the browser keeps vertical page scrolling), with
// dots, and arrows for mouse users, in the label row so the section keeps its
// height. Never advances on its own.
const NextUpCarousel = ({
  birthdays,
  circles,
  today,
}: {
  birthdays: UpcomingBirthday[];
  circles: Circle[];
  today: Date;
}) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  // Tracked by person, so the same person stays in view when the list
  // changes (a filter, an add, edit or delete); otherwise back to the first.
  const [activeId, setActiveId] = useState<number | null>(null);
  const found = birthdays.findIndex((b) => b.person.id === activeId);
  const activeIndex = found === -1 ? 0 : found;
  const count = birthdays.length;
  const slidesKey = birthdays.map((b) => b.person.id).join(",");

  // Slides are one scroller width apart (slide width plus the gap that
  // matches the scroller's padding), so the index is scrollLeft / width.
  const scrollToIndex = (index: number, behavior: ScrollBehavior) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollTo({ left: index * scroller.clientWidth, behavior });
  };

  // Keep the scroll position on the active person when the slides change.
  useLayoutEffect(() => {
    scrollToIndex(activeIndex, "instant");
    // Only when the set of slides changes, not on every swipe.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slidesKey]);

  const handleScroll = () => {
    const scroller = scrollerRef.current;
    if (!scroller || scroller.clientWidth === 0) return;
    const index = Math.round(scroller.scrollLeft / scroller.clientWidth);
    const birthday = birthdays[Math.min(Math.max(index, 0), count - 1)];
    if (birthday) setActiveId(birthday.person.id);
  };

  const goTo = (index: number) => {
    const target = Math.min(Math.max(index, 0), count - 1);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollToIndex(target, reduceMotion ? "instant" : "smooth");
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") goTo(activeIndex - 1);
    else if (event.key === "ArrowRight") goTo(activeIndex + 1);
    else return;
    event.preventDefault();
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={`Next up: ${count} birthdays`}
      className="flex flex-col gap-1 sm:gap-3"
      onKeyDown={handleKeyDown}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className={`flex ${labelClass}`}>Next Up</h2>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1" aria-hidden>
            {birthdays.map((b, index) => (
              <span
                key={b.person.id}
                className={`size-1.5 rounded-full transition-colors motion-reduce:transition-none ${
                  index === activeIndex ? "bg-confetti-ink" : "bg-confetti-ink/20"
                }`}
              />
            ))}
          </div>
          {/* Mouse and trackpad users; touch screens swipe. */}
          <div className="-my-1.5 hidden items-center gap-1 pointer-fine:flex">
            <ArrowButton
              direction="left"
              size="sm"
              label="Previous birthday"
              disabled={activeIndex === 0}
              onClick={() => goTo(activeIndex - 1)}
            />
            <ArrowButton
              direction="right"
              size="sm"
              label="Next birthday"
              disabled={activeIndex === count - 1}
              onClick={() => goTo(activeIndex + 1)}
            />
          </div>
        </div>
      </div>
      {/* The padding (offset by the margin) keeps focus outlines from being
          clipped; the matching gap keeps slides one scroller width apart. */}
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="-m-1 flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {birthdays.map((birthday, index) => (
          <div
            key={birthday.person.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${count}`}
            // Off-screen cards stay out of the tab order and screen reader.
            inert={index !== activeIndex}
            className="w-full shrink-0 snap-center snap-always"
          >
            <NextBirthdayButton birthday={birthday} circles={circles} today={today} />
          </div>
        ))}
      </div>
    </div>
  );
};

const NextBirthdayButton = ({
  birthday,
  circles,
  today,
}: {
  birthday: UpcomingBirthday;
  circles: Circle[];
  today: Date;
}) => {
  const { openProfile } = useProfile();
  return (
    <button
      type="button"
      className="w-full cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink"
      onClick={() => openProfile(birthday.person.id)}
    >
      <NextBirthday
        person={birthday.person}
        circle={getCircleForPerson(birthday.person, circles)}
        date={birthday.date}
        daysAway={getDaysUntil(birthday.date, today)}
      />
    </button>
  );
};

const NextBirthday = ({
  person,
  circle,
  date,
  daysAway,
}: {
  person: Person;
  circle: Circle | undefined;
  date: Date;
  daysAway: number;
}) => (
  <div className="flex items-center gap-4">
    <BirthdayRow
      person={person}
      circle={circle}
      occurrenceYear={date.getFullYear()}
      size="compact"
    />
    <div className="flex shrink-0 flex-col items-end">
      <span className="text-[17px] leading-none font-bold text-confetti-ink tabular-nums sm:text-[34px]">
        {daysAway}
      </span>
      <span className="mt-2 text-[9px] sm:text-[11px] font-semibold tracking-[0.14em] text-confetti-muted uppercase">
        day{daysAway === 1 ? "" : "s"}
      </span>
    </div>
  </div>
);
