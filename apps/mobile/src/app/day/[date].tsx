import { ScrollView, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { formatBirthdayCount, getBirthdaysForDate } from "@confetti/core/calendar";
import { filterPeopleByCircle, getCircleForPerson } from "@confetti/core/circles";
import { formatDayMonth, formatLongDate, parseIsoDate } from "@confetti/core/dates";
import { BirthdayRow } from "@/components/birthday/BirthdayRow";
import { PlusIcon } from "@/components/icons/Icons";
import { SheetHeader } from "@/components/navigation/SheetHeader";
import { Button } from "@/components/ui/Button";
import { PressableCard } from "@/components/ui/Card";
import { useData } from "@/data/DataProvider";
import { colours, PAGE_PADDING, space } from "@/theme";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

// One day's birthdays, as the web's day sheet (half-height, drag to expand).
// Opened from the calendar with its circle filter, if any.
export default function DaySheet() {
  const { date, circle } = useLocalSearchParams<{ date: string; circle?: string }>();
  const { people, circles } = useData();
  const day = typeof date === "string" && ISO_DATE.test(date) ? parseIsoDate(date) : null;
  const circleId = circle ? Number(circle) : null;
  const visible = filterPeopleByCircle(people, Number.isInteger(circleId) ? circleId : null);
  const birthdays = day ? getBirthdaysForDate(visible, day) : [];
  const has = birthdays.length > 0;

  // Close this sheet, then open the next screen from the calendar.
  const open = (go: () => void) => {
    router.back();
    go();
  };

  return (
    <ScrollView style={styles.sheet} contentContainerStyle={styles.content}>
      <SheetHeader
        title={day ? formatLongDate(day) : "Day"}
        subtitle={has ? formatBirthdayCount(birthdays.length) : "No birthdays on this day"}
      />
      {day
        ? birthdays.map((person) => (
            <PressableCard key={person.id} onPress={() => open(() => router.push(`/person/${person.id}`))}>
              <BirthdayRow
                person={person}
                circle={getCircleForPerson(person, circles)}
                occurrenceYear={day.getFullYear()}
              />
            </PressableCard>
          ))
        : null}
      {day ? (
        <View style={styles.add}>
          <Button
            variant={has ? "dashed" : "accent"}
            icon={<PlusIcon size={14} />}
            label={`Add ${has ? "another" : "birthday"} on ${formatDayMonth(day)}`}
            onPress={() =>
              open(() =>
                router.push({
                  pathname: "/add-birthday",
                  params: {
                    day: day.getDate(),
                    month: day.getMonth() + 1,
                    ...(Number.isInteger(circleId) && circleId !== null ? { circleId } : {}),
                  },
                }),
              )
            }
          />
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: colours.surface },
  content: { gap: space.md, padding: PAGE_PADDING, paddingTop: space.xxl },
  add: { marginTop: space.sm },
});
