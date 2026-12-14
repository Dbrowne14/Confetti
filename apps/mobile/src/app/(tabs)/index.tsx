import { router } from "expo-router";
import { toIsoDate } from "@confetti/core/dates";
import { MonthCalendar } from "@/components/calendar/MonthCalendar";
import { NextUp } from "@/components/calendar/NextUp";
import { TabHeader } from "@/components/navigation/TabHeader";
import { Screen } from "@/components/ui/Screen";
import { useData } from "@/data/DataProvider";
import { DataState } from "@/data/DataState";
import { usePullToRefresh } from "@/data/usePullToRefresh";

// Next up and the month calendar, always showing everyone. Tapping a day
// opens its sheet (who's celebrating, add a birthday on it).
export default function CalendarScreen() {
  const { people, circles, today } = useData();

  return (
    <Screen refreshControl={usePullToRefresh()}>
      <TabHeader />
      <DataState>
        <NextUp people={people} circles={circles} today={today} />
        <MonthCalendar
          people={people}
          circles={circles}
          today={today}
          onSelectDay={(day) =>
            router.push({ pathname: "/day/[date]", params: { date: toIsoDate(day) } })
          }
        />
      </DataState>
    </Screen>
  );
}
