"use client";
import { useState } from "react";
import { ArrowButton } from "@/components/ui/ArrowButton";
import type { Circle } from "@confetti/core/types";
import type { Person } from "@confetti/core/types";
import { CalendarDay } from "./CalendarDay";
import { useOwnBirthday } from "@/components/ownBirthday/OwnBirthdayProvider";
import { isOwnBirthdayOn } from "@confetti/core/ownBirthday";
import { useToday } from "@/components/layout/TodayProvider";
import { monthNames } from "@confetti/core/dates";
import { weekdayLabels } from "@confetti/core/calendar";
import {
  getBirthdaysForDate,
  getCalendarWeeks,
  getDayMarkers,
  isSameDay,
} from "@confetti/core/calendar";

// How far ahead of the current month the user can browse.
const MONTHS_AHEAD = 12;

type MonthCalendarProps = {
  people: Person[];
  circles: Circle[];
  selectedDay: Date | null;
  onSelectDay: (day: Date) => void;
};

export const MonthCalendar = ({
  people,
  circles,
  selectedDay,
  onSelectDay,
}: MonthCalendarProps) => {
  const today = useToday();
  const { birthday: ownBirthday, pieces } = useOwnBirthday();
  const firstMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastMonth = new Date(
    today.getFullYear(),
    today.getMonth() + MONTHS_AHEAD,
    1,
  );

  // Always the 1st of the month being shown.
  const [visibleMonth, setVisibleMonth] = useState(firstMonth);
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();

  const handlePreviousMonth = () =>
    setVisibleMonth(new Date(year, month - 1, 1));
  const handleNextMonth = () => setVisibleMonth(new Date(year, month + 1, 1));

  const weeks = getCalendarWeeks(year, month, { fixedWeeks: true });

  return (
    <div className="w-full max-w-180 self-start rounded-3xl bg-confetti-surface p-4 sm:p-5">
      <div className="flex items-center justify-between gap-4 pb-4 sm:pb-5">
        <h2 className="font-serif text-2xl leading-tight font-semibold tracking-tight text-confetti-ink sm:text-[2rem]">
          {`${monthNames[month]} ${year}`}
        </h2>
        <div className="flex shrink-0 items-center gap-2">
          <ArrowButton
            direction="left"
            label="Previous month"
            onClick={handlePreviousMonth}
            disabled={visibleMonth <= firstMonth}
          />
          <ArrowButton
            direction="right"
            label="Next month"
            onClick={handleNextMonth}
            disabled={visibleMonth >= lastMonth}
          />
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 pb-2 sm:pb-3">
        {weekdayLabels.map((weekday) => (
          <div
            key={weekday}
            className="text-center text-[10px] font-medium tracking-widest text-confetti-muted uppercase sm:text-[11px]"
          >
            {weekday}
          </div>
        ))}
      </div>

      {/* Always six weeks, so the card never changes height between months. */}
      <div className="grid auto-rows-12 grid-cols-7 gap-x-1 gap-y-2.5 sm:auto-rows-16 lg:auto-rows-19">
        {weeks.flat().map((date) => (
          <CalendarDay
            key={date.getTime()}
            date={date}
            isCurrentMonth={date.getMonth() === month}
            isToday={isSameDay(date, today)}
            isSelected={selectedDay !== null && isSameDay(date, selectedDay)}
            markers={getDayMarkers(getBirthdaysForDate(people, date), circles, {
              isOwnBirthday: isOwnBirthdayOn(ownBirthday, date),
            })}
            pieces={pieces}
            onSelect={onSelectDay}
          />
        ))}
      </div>
    </div>
  );
};
