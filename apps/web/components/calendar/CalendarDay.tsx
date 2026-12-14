import { formatDayLabel, type DayMarkers } from "@confetti/core/calendar";

type CalendarDayProps = {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  markers: DayMarkers;
  onSelect: (date: Date) => void;
};

// One day of the month, drawn like the mobile app (Phase 7.5): a rounded
// square filled with the circle's tint (rules in @confetti/core/calendar),
// with dots for 1–3 people or a count bubble for 4+ on its bottom edge.
// Today has a solid outline; the selected day a dashed one. Days outside
// the month are faded.
export const CalendarDay = ({
  date,
  isCurrentMonth,
  isToday,
  isSelected,
  markers,
  onSelect,
}: CalendarDayProps) => {
  const faded = isCurrentMonth ? "" : "opacity-55";
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      aria-current={isToday ? "date" : undefined}
      aria-label={formatDayLabel(date, markers, { isToday, isSelected })}
      onClick={() => onSelect(date)}
      className="group flex cursor-pointer items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-confetti-coral"
    >
      <span
        className={`relative flex size-9.5 items-center justify-center rounded-xl sm:size-12 sm:rounded-[14px] lg:size-14 lg:rounded-2xl ${
          isToday
            ? "outline-[1.5px] outline-offset-3 outline-confetti-ink"
            : isSelected
              ? "outline-2 outline-offset-3 outline-confetti-ink outline-dashed"
              : ""
        }`}
      >
        <span
          aria-hidden
          className={`absolute inset-0 rounded-[inherit] ${faded} ${
            markers.fill ? "" : "group-hover:bg-confetti-active"
          }`}
          style={markers.fill ? { backgroundColor: markers.fill } : undefined}
        />
        <span
          className={`relative text-base tabular-nums sm:text-[17px] ${
            isToday ? "font-extrabold" : "font-medium"
          } ${isCurrentMonth ? "text-confetti-ink" : "text-confetti-out-of-month"}`}
        >
          {date.getDate()}
        </span>
        <Markers markers={markers} className={faded} />
      </span>
    </button>
  );
};

// Dots (1–3 people) or a count bubble (4+), centred on the shape's bottom edge.
const Markers = ({ markers, className }: { markers: DayMarkers; className: string }) => {
  if (markers.count === 0) return null;
  const position = `absolute left-1/2 top-full flex -translate-x-1/2 -translate-y-1/2 ${className}`;
  if (markers.dots.length === 0) {
    return (
      <span
        aria-hidden
        className={`${position} h-3.75 min-w-4.25 items-center justify-center rounded-lg border border-confetti-ink/35 bg-confetti-raised px-1 text-[9.5px] leading-none font-bold text-confetti-ink tabular-nums`}
      >
        {markers.count}
      </span>
    );
  }
  return (
    <span aria-hidden className={`${position} gap-px`}>
      {markers.dots.map((colour, index) => (
        <span
          key={index}
          className="size-2.75 rounded-full border-2 border-confetti-raised"
          style={{ backgroundColor: colour }}
        />
      ))}
    </span>
  );
};
