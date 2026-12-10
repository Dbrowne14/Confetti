import { useState } from "react";
import { router } from "expo-router";
import { filterPeopleByCircle } from "@confetti/core/circles";
import { toIsoDate } from "@confetti/core/dates";
import { CircleFilter } from "@/components/calendar/CircleFilter";
import { MonthCalendar } from "@/components/calendar/MonthCalendar";
import { NextUp } from "@/components/calendar/NextUp";
import { TabHeader } from "@/components/navigation/TabHeader";
import { Screen } from "@/components/ui/Screen";
import { useData } from "@/data/DataProvider";
import { DataState } from "@/data/DataState";
import { usePullToRefresh } from "@/data/usePullToRefresh";

// Next up, circle filters and the month calendar, as the web's Calendar page.
// Tapping a day opens its sheet (who's celebrating, add a birthday on it).
export default function CalendarScreen() {
  const { people, circles, today } = useData();
  const [circleId, setCircleId] = useState<number | null>(null);
  // A circle deleted elsewhere falls back to All.
  const selected = circles.some((circle) => circle.id === circleId) ? circleId : null;
  const visible = filterPeopleByCircle(people, selected);

  return (
    <Screen refreshControl={usePullToRefresh()}>
      <TabHeader subtitle="Every birthday that matters, sorted your way." />
      <DataState>
        <NextUp
          people={visible}
          circles={circles}
          today={today}
          hasAnyBirthdays={people.length > 0}
          circleId={selected}
        />
        <CircleFilter circles={circles} selectedCircleId={selected} onSelect={setCircleId} />
        <MonthCalendar
          people={visible}
          circles={circles}
          today={today}
          onSelectDay={(day) =>
            router.push({
              pathname: "/day/[date]",
              params: selected === null ? { date: toIsoDate(day) } : { date: toIsoDate(day), circle: selected },
            })
          }
        />
      </DataState>
    </Screen>
  );
}
