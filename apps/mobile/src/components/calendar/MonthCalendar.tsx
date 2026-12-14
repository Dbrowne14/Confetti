import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import {
  formatDayLabel,
  getBirthdaysForDate,
  getCalendarWeeks,
  getDayMarkers,
  isSameDay,
  weekdayLabels,
  type DayMarkers,
} from "@confetti/core/calendar";
import { monthNames } from "@confetti/core/dates";
import type { Circle, Person } from "@confetti/core/types";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons/Icons";
import { AppText } from "@/components/ui/AppText";
import { IconButton } from "@/components/ui/IconButton";
import { colours, fontFamily, radius, space } from "@/theme";

// How far ahead of the current month the user can browse (as the web).
const MONTHS_AHEAD = 12;

// Day geometry (pt).
const CELL_HEIGHT = 46;
const ROW_GAP = 10;
const SHAPE = 38;
const SHAPE_RADIUS = 12;
const OUTLINE_OFFSET = 3;
const TODAY_OUTLINE = 1.5;
const SELECTED_OUTLINE = 2;
const DOT = 7;
const DOT_RING = 2;
const BUBBLE_HEIGHT = 15;
const OUT_OF_MONTH_OPACITY = 0.55;

// The month: six fixed rows so it never changes height. Each day shows its
// birthdays with a fill and markers (rules in @confetti/core/calendar);
// today has a solid outline, the last tapped day a dashed one.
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
  const [selected, setSelected] = useState<Date | null>(null);
  // Keep the shown month in range if "today" moves on (a new month, or a
  // different time zone).
  const shown =
    visibleMonth < firstMonth ? firstMonth : visibleMonth > lastMonth ? lastMonth : visibleMonth;
  const year = shown.getFullYear();
  const month = shown.getMonth();
  const weeks = getCalendarWeeks(year, month, { fixedWeeks: true });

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

      <View style={styles.weeks}>
        {weeks.map((week) => (
          <View key={week[0].getTime()} style={styles.week}>
            {week.map((date) => (
              <CalendarDay
                key={date.getTime()}
                date={date}
                isCurrentMonth={date.getMonth() === month}
                isToday={isSameDay(date, today)}
                isSelected={selected !== null && isSameDay(date, selected)}
                markers={getDayMarkers(getBirthdaysForDate(people, date), circles)}
                onPress={() => {
                  setSelected(date);
                  onSelectDay(date);
                }}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
};

const CalendarDay = ({
  date,
  isCurrentMonth,
  isToday,
  isSelected,
  markers,
  onPress,
}: {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  markers: DayMarkers;
  onPress: () => void;
}) => {
  const faded = isCurrentMonth ? null : styles.faded;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={formatDayLabel(date, markers, { isToday, isSelected })}
      accessibilityState={{ selected: isSelected }}
      onPress={onPress}
      style={styles.cell}
    >
      {({ pressed }) => (
        <View style={styles.shape}>
          <View
            style={[
              styles.fill,
              { backgroundColor: markers.fill ?? (pressed ? colours.active : "transparent") },
              faded,
            ]}
          />
          {/* Today keeps its solid outline even when tapped. */}
          {isToday ? (
            <View style={[styles.outline, styles.todayOutline]} />
          ) : isSelected ? (
            <View style={[styles.outline, styles.selectedOutline]} />
          ) : null}
          <AppText
            style={[
              styles.number,
              isToday && styles.todayNumber,
              !isCurrentMonth && styles.outOfMonthNumber,
            ]}
            maxFontSizeMultiplier={1.15}
          >
            {date.getDate()}
          </AppText>
          <Markers markers={markers} style={faded} />
        </View>
      )}
    </Pressable>
  );
};

// Dots (1–3 people) or a count bubble (4+), centred on the shape's bottom edge.
const Markers = ({ markers, style }: { markers: DayMarkers; style: object | null }) => {
  if (markers.count === 0) return null;
  if (markers.dots.length === 0) {
    return (
      <View style={[styles.markers, { bottom: -BUBBLE_HEIGHT / 2 }, style]}>
        <View style={styles.bubble}>
          <AppText style={styles.bubbleText} maxFontSizeMultiplier={1}>
            {markers.count}
          </AppText>
        </View>
      </View>
    );
  }
  return (
    <View style={[styles.markers, styles.dots, { bottom: -(DOT + DOT_RING * 2) / 2 }, style]}>
      {markers.dots.map((colour, index) => (
        <View key={index} style={[styles.dot, { backgroundColor: colour }]} />
      ))}
    </View>
  );
};

const outlineInset = (width: number) => -(OUTLINE_OFFSET + width);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colours.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colours.line,
    paddingHorizontal: space.md,
    paddingTop: space.md,
    paddingBottom: space.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: space.xs,
    paddingBottom: space.sm,
  },
  arrows: { flexDirection: "row", gap: space.sm },
  weeks: { gap: ROW_GAP },
  week: { flexDirection: "row" },
  weekday: { flex: 1, textAlign: "center", letterSpacing: 1, paddingBottom: space.sm },
  cell: { flex: 1, height: CELL_HEIGHT, alignItems: "center", justifyContent: "center" },
  shape: { width: SHAPE, height: SHAPE, alignItems: "center", justifyContent: "center" },
  fill: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: SHAPE_RADIUS },
  faded: { opacity: OUT_OF_MONTH_OPACITY },
  outline: { position: "absolute", borderColor: colours.ink },
  todayOutline: {
    top: outlineInset(TODAY_OUTLINE),
    left: outlineInset(TODAY_OUTLINE),
    right: outlineInset(TODAY_OUTLINE),
    bottom: outlineInset(TODAY_OUTLINE),
    borderWidth: TODAY_OUTLINE,
    borderRadius: SHAPE_RADIUS + OUTLINE_OFFSET + TODAY_OUTLINE,
  },
  selectedOutline: {
    top: outlineInset(SELECTED_OUTLINE),
    left: outlineInset(SELECTED_OUTLINE),
    right: outlineInset(SELECTED_OUTLINE),
    bottom: outlineInset(SELECTED_OUTLINE),
    borderWidth: SELECTED_OUTLINE,
    borderStyle: "dashed",
    borderRadius: SHAPE_RADIUS + OUTLINE_OFFSET + SELECTED_OUTLINE,
  },
  number: {
    fontFamily: fontFamily.medium,
    fontSize: 17,
    lineHeight: 22,
    color: colours.ink,
    fontVariant: ["tabular-nums"],
  },
  todayNumber: { fontFamily: fontFamily.extrabold },
  outOfMonthNumber: { color: colours.outOfMonth },
  markers: { position: "absolute", left: -8, right: -8, alignItems: "center" },
  dots: { flexDirection: "row", justifyContent: "center", gap: 5 - DOT_RING * 2 },
  dot: {
    width: DOT + DOT_RING * 2,
    height: DOT + DOT_RING * 2,
    borderRadius: radius.full,
    borderWidth: DOT_RING,
    borderColor: colours.raised,
  },
  bubble: {
    height: BUBBLE_HEIGHT,
    minWidth: 17,
    paddingHorizontal: 4,
    borderRadius: 8,
    backgroundColor: colours.raised,
    borderWidth: 1,
    borderColor: "rgba(59,36,25,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  bubbleText: {
    fontFamily: fontFamily.bold,
    fontSize: 9.5,
    lineHeight: 12,
    color: colours.ink,
    fontVariant: ["tabular-nums"],
  },
});
