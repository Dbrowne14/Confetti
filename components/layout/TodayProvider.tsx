"use client";

import { createContext, ReactNode, useContext, useMemo } from "react";
import { IsoDate, parseIsoDate } from "@/lib/utils/dateUtils";

const TodayContext = createContext<IsoDate | null>(null);

// "Today" in the user's saved time zone, worked out once per request on the
// server. Using it instead of new Date() keeps the server render and the
// browser in step (no hydration mismatch around midnight) and gives the same
// answer on every device.
export const TodayProvider = ({
  today,
  children,
}: {
  today: IsoDate;
  children: ReactNode;
}) => <TodayContext.Provider value={today}>{children}</TodayContext.Provider>;

// Local-midnight Date for today's calendar date.
export const useToday = () => {
  const today = useContext(TodayContext);
  if (!today) throw new Error("useToday must be used inside TodayProvider");
  return useMemo(() => parseIsoDate(today), [today]);
};
