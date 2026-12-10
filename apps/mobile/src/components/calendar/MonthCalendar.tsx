import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import {
  formatBirthdayCount,
  getBirthdaysForDate,
  getCalendarWeeks,
  isSameDay,
  weekdayLabels,
} from "@confetti/core/calendar";
import { getCircleForPerson } from "@confetti/core/circles";
import { formatLongDate, monthNames } from "@confetti/core/dates";
import type { Circle, Person } from "@confetti/core/types";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons/Icons";
import { AppText } from "@/components/ui/AppText";
import { IconButton } from "@/components/ui/IconButton";
import { colours, radius, space } from "@/theme";

// How far ahead of the current month the user can browse (as the web).
const MONTHS_AHEAD = 12;
// Dots that fit under a day; more birthdays than this show as "+n".
const MAX_DOTS = 3;
const UNCATEGORISED_COLOUR = "#d3d3d3";

export const MonthCalendar = ({
  people,
  circles,
  today,
  onSelectDay,
}: {
  people: Person[];
  circles: Circle[];
  today: Date;
  onSelectDay: (day: Date) => void;
}) => {
  const firstMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastMonth = new Date(today.getFullYear(), today.getMonth() + MONTHS_AHEAD, 1);
  const [visibleMonth, setVisibleMonth] = useState(firstMonth);
  // Keep the shown month in range if "today" moves on (a new month, or a
  // different time zone).
  const shown =
    visibleMonth < firstMonth ? firstMonth : visibleMonth > lastMonth ? lastMonth : visibleMonth;
  const year = shown.getFullYear();
  const month = shown.getMonth();
  const weeks = getCalendarWeeks(year, month);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <AppText variant="title" accessibilityRole="header" accessibilityLiveRegion="polite">
          {`${monthNames[month]} ${year}`}
        </AppText>
        <View style={styles.arrows}>
          <IconButton
            accessibilityLabel="Previous month"
            disabled={shown <= firstMonth}
            onPress={() => setVisibleMonth(new Date(year, month - 1, 1))}
          >
            <ChevronLeftIcon size={14} />
          </IconButton>
          <IconButton
            accessibilityLabel="Next month"
            disabled={shown >= lastMonth}
            onPress={() => setVisibleMonth(new Date(year, month + 1, 1))}
          >
            <ChevronRightIcon size={14} />
          </IconButton>
        </View>
      </View>

      <View style={styles.week} importantForAccessibility="no-hide-descendants">
        {weekdayLabels.map((label) => (
          <AppText key={label} variant="caption" tone="muted" style={styles.weekday}>
            {label.toUpperCase()}
          </AppText>
        ))}
      </View>

      {weeks.map((week) => (
        <View key={week[0].getTime()} style={styles.week}>
          {week.map((date) => (
            <CalendarDay
              key={date.getTime()}
              date={date}
              isCurrentMonth={date.getMonth() === month}
              isToday={isSameDay(date, today)}
              birthdays={getBirthdaysForDate(people, date)}
              circles={circles}
              onPress={() => onSelectDay(date)}
            />
          ))}
        </View>
      ))}
    </View>
  );
};

const CalendarDay = ({
  date,
  isCurrentMonth,
  isToday,
  birthdays,
  circles,
  onPress,
}: {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  birthdays: Person[];
  circles: Circle[];
  onPress: () => void;
}) => {
  const label = formatLongDate(date);
  const extra = birthdays.length - MAX_DOTS;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        birthdays.length > 0 ? `${label}, ${formatBirthdayCount(birthdays.length)}` : label
      }
      accessibilityHint={isToday ? "Today" : undefined}
      onPress={onPress}
      style={({ pressed }) => [styles.day, isToday && styles.today, pressed && styles.pressed]}
    >
      <AppText
        variant={isToday ? "bodyStrong" : "body"}
        tone={isCurrentMonth ? "ink" : "muted"}
        style={[styles.number, !isCurrentMonth && styles.otherMonth]}
        maxFontSizeMultiplier={1.3}
      >
        {date.getDate()}
      </AppText>
      <View style={styles.dots}>
        {birthdays.slice(0, MAX_DOTS).map((person) => (
          <View
            key={person.id}
            style={[
              styles.dot,
              { backgroundColor: getCircleForPerson(person, circles)?.colour ?? UNCATEGORISED_COLOUR },
            ]}
          />
        ))}
        {extra > 0 ? (
          <AppText variant="caption" tone="muted" style={styles.more} maxFontSizeMultiplier={1}>
            +{extra}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colours.surface,
    borderRadius: radius.xl,
    padding: space.lg,
    gap: space.xs,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: space.md,
  },
  arrows: { flexDirection: "row", gap: space.sm },
  week: { flexDirection: "row", gap: space.xs },
  weekday: { flex: 1, textAlign: "center", letterSpacing: 1, paddingBottom: space.xs },
  day: {
    flex: 1,
    height: 50,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  today: { borderWidth: 1.5, borderColor: colours.ink },
  pressed: { backgroundColor: colours.active },
  number: { fontVariant: ["tabular-nums"] },
  otherMonth: { opacity: 0.6 },
  dots: { flexDirection: "row", alignItems: "center", gap: 3, height: 8 },
  dot: { width: 6, height: 6, borderRadius: radius.full },
  more: { fontSize: 9, lineHeight: 10 },
});
