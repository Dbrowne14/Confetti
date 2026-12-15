import { formatDayLabel, type DayMarkers } from "@confetti/core/calendar";
import { BurstPieces } from "@/components/ownBirthday/LogoMark";
import type { Pieces } from "@/components/ownBirthday/OwnBirthdayProvider";

type CalendarDayProps = {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  markers: DayMarkers;
  // Your birthday's confetti: still, bursting (first visit that day) or not
  // yet known.
  pieces?: Pieces;
  onSelect: (date: Date) => void;
};

// One day of the month, drawn like the mobile app (Phase 7.5): a rounded
// square filled with the circle's tint (rules in @confetti/core/calendar),
// with dots for 1–3 people or a count bubble for 4+ on its bottom edge.
// Today has a solid outline; the selected day a dashed one. Days outside
// the month are faded. Your own birthday (Phase 7.9) is the logo: an ink
// square with a cream number and four confetti pieces breaking out of its
// top-right corner; other people's dots stay on its edge.
export const CalendarDay = ({
  date,
  isCurrentMonth,
  isToday,
  isSelected,
  markers,
  pieces = "still",
  onSelect,
}: CalendarDayProps) => {
  const own = markers.isOwnBirthday;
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
            isToday || own ? "font-extrabold" : "font-medium"
          } ${own ? "text-confetti-surface" : isCurrentMonth ? "text-confetti-ink" : "text-confetti-out-of-month"}`}
        >
          {date.getDate()}
        </span>
        {own && <CellPieces pieces={pieces} className={faded} />}
        <Markers markers={markers} className={faded} />
      </span>
    </button>
  );
};

// The spec's pieces, in the coordinates of a 46-unit cell whose square is
// 4–42: the SVG is the square plus 4/38 on each side, overflowing above and
// to the right into the row and column gaps.
const CellPieces = ({ pieces, className }: { pieces: Pieces; className: string }) => (
  <svg
    aria-hidden
    viewBox="0 0 46 46"
    className={`pointer-events-none absolute -inset-[10.5%] size-[121%] overflow-visible ${className}`}
  >
    <BurstPieces pieces={pieces}>
      <g style={{ "--burst-x": "-6px", "--burst-y": "7px" } as React.CSSProperties}>
        <rect x="37" y="-4" width="9" height="3.8" rx="1.4" fill="#f5866b" transform="rotate(-32 41.5 -2.1)" />
      </g>
      <g style={{ "--burst-x": "-2px", "--burst-y": "8px" } as React.CSSProperties}>
        <path d="M29.5 -5.5 35.5 -4 31.2 .2z" fill="#e0a33c" />
      </g>
      <g style={{ "--burst-x": "-8px", "--burst-y": "2px" } as React.CSSProperties}>
        <circle cx="46.6" cy="10" r="2.4" fill="#2e4a6b" />
      </g>
      <g style={{ "--burst-x": "-8px", "--burst-y": "-1px" } as React.CSSProperties}>
        <path
          d="M43.6 21.5c1.2-1.5 2.4 1.5 3.6 0s2.4 1.5 3.6 0"
          stroke="#6e9e6a"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </BurstPieces>
  </svg>
);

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
