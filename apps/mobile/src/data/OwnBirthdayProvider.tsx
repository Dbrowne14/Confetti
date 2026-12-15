import { createContext, use, useEffect, useMemo, useState } from "react";
import { AccessibilityInfo } from "react-native";
import * as SecureStore from "expo-secure-store";
import { toIsoDate } from "@confetti/core/dates";
import { getOwnBirthday, type OwnBirthday, type OwnBirthdayStatus } from "@confetti/core/ownBirthday";
import { useAuth } from "@/auth/AuthProvider";
import { useData } from "./DataProvider";

// On the day: "pending" until we know whether the burst already played
// today (pieces hidden, so they never flash), then "burst" the first time
// this phone opens the app that day, else "still" (and always "still" with
// Reduce Motion on).
export type Pieces = "pending" | "burst" | "still";

type OwnBirthdayValue = {
  birthday: OwnBirthday | null;
  status: OwnBirthdayStatus | null;
  displayName: string | null;
  pieces: Pieces;
};

const OwnBirthdayContext = createContext<OwnBirthdayValue | null>(null);

const BURST_KEY = "confetti.burstShown";

// The user's own birthday (Phase 7.9) for the calendar, Next up, Upcoming
// and the header, worked out from "today" in the profile's time zone.
export const OwnBirthdayProvider = ({ children }: { children: React.ReactNode }) => {
  const { profile } = useAuth();
  const { today } = useData();
  const birthday = profile?.ownBirthday ?? null;
  const status = useMemo(() => getOwnBirthday(birthday, today), [birthday, today]);
  const isToday = status?.isToday ?? false;
  const [pieces, setPieces] = useState<Pieces>("pending");

  useEffect(() => {
    if (!isToday) return;
    let active = true;
    const date = toIsoDate(today);
    (async () => {
      const [shown, reduceMotion] = await Promise.all([
        SecureStore.getItemAsync(BURST_KEY).catch(() => null),
        AccessibilityInfo.isReduceMotionEnabled().catch(() => false),
      ]);
      await SecureStore.setItemAsync(BURST_KEY, date).catch(() => undefined);
      if (active) setPieces(shown === date || reduceMotion ? "still" : "burst");
    })();
    return () => {
      active = false;
    };
  }, [isToday, today]);

  const value = useMemo(
    () => ({
      birthday,
      status,
      displayName: profile?.displayName ?? null,
      pieces: isToday ? pieces : ("still" as const),
    }),
    [birthday, status, profile?.displayName, isToday, pieces],
  );
  return <OwnBirthdayContext value={value}>{children}</OwnBirthdayContext>;
};

export const useOwnBirthday = () => {
  const value = use(OwnBirthdayContext);
  if (!value) throw new Error("useOwnBirthday must be used inside OwnBirthdayProvider");
  return value;
};
