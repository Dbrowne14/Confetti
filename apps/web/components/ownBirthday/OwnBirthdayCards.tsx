"use client";

import Link from "next/link";
import { formatDaysAway } from "@confetti/core/birthdays";
import { formatLongDate } from "@confetti/core/dates";
import {
  formatHappyBirthday,
  formatOwnBirthdayDetail,
  formatTurningToday,
  OWN_BIRTHDAY_TITLE,
  type OwnBirthdayStatus,
} from "@confetti/core/ownBirthday";
import { sectionLabelClass } from "@/components/ui/sectionLabel";
import { BurstPieces, LogoMark } from "./LogoMark";
import { useOwnBirthday } from "./OwnBirthdayProvider";

// The user's own birthday isn't a person: its cards open the Birthday
// setting on Account instead of a profile.
export const BIRTHDAY_SETTING_HREF = "/account?panel=birthday";

const cardLink =
  "block w-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink";

const CountdownPill = ({ daysUntil }: { daysUntil: number }) => (
  <span className="shrink-0 rounded-md bg-confetti-coral px-2 py-1 text-[11px] leading-none font-semibold text-confetti-ink tabular-nums">
    {formatDaysAway(daysUntil)}
  </span>
);

// Next up, within 30 days: the first card.
export const OwnBirthdayCard = ({ status }: { status: OwnBirthdayStatus }) => (
  <Link href={BIRTHDAY_SETTING_HREF} className={cardLink}>
    <div className="flex items-center gap-3 rounded-2xl border-[1.5px] border-confetti-coral bg-confetti-raised px-3 py-2.5 sm:gap-3.5">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-confetti-coral-light">
        <LogoMark className="size-7.5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[15px] leading-snug font-semibold text-confetti-ink">
          {OWN_BIRTHDAY_TITLE}
        </span>
        <span className="truncate text-sm text-confetti-muted">{formatOwnBirthdayDetail(status)}</span>
      </span>
      <CountdownPill daysUntil={status.daysUntil} />
    </div>
  </Link>
);

// On the day: the greeting, above Next up.
export const OwnBirthdayGreeting = ({ status }: { status: OwnBirthdayStatus }) => {
  const { displayName, pieces } = useOwnBirthday();
  return (
    <section aria-labelledby="own-birthday-greeting" className="flex flex-col gap-2">
      <h2 className={sectionLabelClass}>Today</h2>
      <div className="relative overflow-hidden rounded-3xl border-[1.5px] border-confetti-coral bg-confetti-raised p-5 sm:p-6">
        <Scatter pieces={pieces} />
        <div className="relative flex flex-col gap-2">
          <LogoMark className="size-9" pieces={pieces} />
          <p className="text-[11px] font-bold tracking-[0.14em] text-confetti-coral uppercase">
            {formatLongDate(status.date)}
          </p>
          <p
            id="own-birthday-greeting"
            className="font-serif text-[2rem] leading-tight font-semibold tracking-tight text-confetti-ink"
          >
            {formatHappyBirthday(displayName)}
          </p>
          <p className="text-[15px] text-confetti-muted">{formatTurningToday(status)}</p>
        </div>
      </div>
    </section>
  );
};

// Confetti scattered over the card's top-right corner, in circle colours.
const Scatter = ({ pieces }: { pieces: "pending" | "burst" | "still" }) => (
  <svg aria-hidden viewBox="0 0 120 90" className="pointer-events-none absolute top-0 right-0 h-24 w-32">
    <BurstPieces pieces={pieces}>
      <g style={{ "--burst-x": "-18px", "--burst-y": "14px" } as React.CSSProperties}>
        <rect x="70" y="14" width="12" height="5" rx="1.8" fill="#f5866b" transform="rotate(-28 76 16.5)" />
      </g>
      <g style={{ "--burst-x": "-10px", "--burst-y": "18px" } as React.CSSProperties}>
        <path d="M96 8 104 10 98 16z" fill="#e0a33c" />
      </g>
      <g style={{ "--burst-x": "-20px", "--burst-y": "6px" } as React.CSSProperties}>
        <circle cx="108" cy="36" r="3.4" fill="#2e4a6b" />
      </g>
      <g style={{ "--burst-x": "-16px", "--burst-y": "-4px" } as React.CSSProperties}>
        <path
          d="M84 50c1.6-2 3.2 2 4.8 0s3.2 2 4.8 0"
          stroke="#6e9e6a"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      <g style={{ "--burst-x": "-12px", "--burst-y": "10px" } as React.CSSProperties}>
        <circle cx="58" cy="30" r="2.4" fill="#bfa8e8" />
      </g>
      <g style={{ "--burst-x": "-8px", "--burst-y": "12px" } as React.CSSProperties}>
        <rect x="112" y="60" width="8" height="3.4" rx="1.2" fill="#e68fab" transform="rotate(24 116 61.7)" />
      </g>
    </BurstPieces>
  </svg>
);

// Upcoming: your row, in date order, coral.
export const OwnBirthdayRow = ({ status }: { status: OwnBirthdayStatus }) => (
  <Link
    href={BIRTHDAY_SETTING_HREF}
    className="flex w-full min-w-0 items-center gap-3 rounded-2xl border border-confetti-coral/45 bg-confetti-coral-light px-3 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink sm:px-3.5"
  >
    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-confetti-raised">
      <LogoMark className="size-6" />
    </span>
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-sm leading-snug font-semibold text-confetti-ink">{OWN_BIRTHDAY_TITLE}</span>
      <span className="truncate text-xs text-confetti-muted">{formatOwnBirthdayDetail(status)}</span>
    </span>
    <CountdownPill daysUntil={status.daysUntil} />
  </Link>
);
