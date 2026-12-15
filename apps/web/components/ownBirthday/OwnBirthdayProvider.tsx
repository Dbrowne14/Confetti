"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toIsoDate } from "@confetti/core/dates";
import { getOwnBirthday, type OwnBirthday, type OwnBirthdayStatus } from "@confetti/core/ownBirthday";
import { useToday } from "@/components/layout/TodayProvider";

type OwnBirthdayContextValue = {
  birthday: OwnBirthday | null;
  // Next one, worked out from today in the profile's time zone.
  status: OwnBirthdayStatus | null;
  displayName: string | null;
  // On the day: "pending" until the browser says whether the burst has
  // already played today (pieces hidden, so they never flash), then "burst"
  // the first time this device opens the app that day, else "still".
  pieces: Pieces;
};

export type Pieces = "pending" | "burst" | "still";

const BURST_KEY = "confetti.burstShown";

const OwnBirthdayContext = createContext<OwnBirthdayContextValue | null>(null);

// The user's own birthday (Phase 7.9) for the calendar, Next up and
// Upcoming. Loaded with the profile in the app layout; only the user sees it.
export const OwnBirthdayProvider = ({
  birthday,
  displayName,
  children,
}: {
  birthday: OwnBirthday | null;
  displayName: string | null;
  children: ReactNode;
}) => {
  const today = useToday();
  const status = useMemo(() => getOwnBirthday(birthday, today), [birthday, today]);
  const isToday = status?.isToday ?? false;
  const [pieces, setPieces] = useState<Pieces>("pending");

  // Once per day per device: remember the last date the burst played.
  useEffect(() => {
    if (!isToday) return;
    const date = toIsoDate(today);
    let shown: string | null = null;
    try {
      shown = window.localStorage.getItem(BURST_KEY);
      window.localStorage.setItem(BURST_KEY, date);
    } catch {
      // Storage blocked (private mode): just show the pieces.
    }
    // Reading storage can only happen after hydration; this is that sync.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPieces(shown === date ? "still" : "burst");
  }, [isToday, today]);

  const value = useMemo(
    () => ({ birthday, status, displayName, pieces: isToday ? pieces : ("still" as const) }),
    [birthday, status, displayName, isToday, pieces],
  );
  return <OwnBirthdayContext.Provider value={value}>{children}</OwnBirthdayContext.Provider>;
};

export const useOwnBirthday = () => {
  const value = useContext(OwnBirthdayContext);
  if (!value) throw new Error("useOwnBirthday must be used inside OwnBirthdayProvider");
  return value;
};
