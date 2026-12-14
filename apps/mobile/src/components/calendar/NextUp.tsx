import { useEffect, useRef, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from "react-native";
import { router } from "expo-router";
import { getNextBirthdays, type UpcomingBirthday } from "@confetti/core/birthdays";
import { getCircleForPerson } from "@confetti/core/circles";
import type { Circle, Person } from "@confetti/core/types";
import { TextLink } from "@/components/auth/TextLink";
import { UpcomingBirthdayRow } from "@/components/birthday/UpcomingBirthdayRow";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { colours, space } from "@/theme";

// Space between carousel cards while swiping.
const SLIDE_GAP = space.sm;
// Ink at 20%, as the web's inactive dots.
const INACTIVE_DOT = "rgba(59,36,25,0.2)";

// "NEXT UP" over a single card: the next birthday, with its circle and date.
// When several people share that date, the cards swipe sideways with dots
// beside the label. The big countdown lives on the person's screen.
export const NextUp = ({
  people,
  circles,
  today,
}: {
  people: Person[];
  circles: Circle[];
  today: Date;
}) => {
  const next = getNextBirthdays(people, today);
  const first = next.at(0);
  if (next.length > 1) {
    return <NextUpCarousel birthdays={next} circles={circles} today={today} />;
  }
  return (
    <View style={styles.section}>
      <AppText variant="label" tone="muted" accessibilityRole="header" style={styles.label}>
        Next up
      </AppText>
      {first ? (
        <UpcomingBirthdayRow
          birthday={first}
          circle={getCircleForPerson(first.person, circles)}
          today={today}
          detail="circle-date"
        />
      ) : (
        <Card style={styles.empty}>
          <AppText variant="body" tone="muted">
            No birthdays yet. Add the first one and it’ll show up here.
          </AppText>
          <TextLink label="Add a birthday" onPress={() => router.push("/add-birthday")} />
        </Card>
      )}
    </View>
  );
};

// A paged horizontal scroller (one card per page, snapping, never advancing
// on its own). iOS locks each drag to one direction, so vertical scrolling and
// pull-to-refresh still work. Screen readers use the dots as an adjustable
// control instead of swiping.
const NextUpCarousel = ({
  birthdays,
  circles,
  today,
}: {
  birthdays: UpcomingBirthday[];
  circles: Circle[];
  today: Date;
}) => {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [width, setWidth] = useState(0);
  // Tracked by person, so the same person stays in view when the list
  // changes (an add, edit or delete); otherwise back to the first.
  const [activeId, setActiveId] = useState<number | null>(null);
  const found = birthdays.findIndex((b) => b.person.id === activeId);
  const activeIndex = found === -1 ? 0 : found;
  const count = birthdays.length;
  const stride = width + SLIDE_GAP;
  const slidesKey = birthdays.map((b) => b.person.id).join(",");

  // Keep the scroll position on the active person when the slides change.
  useEffect(() => {
    if (width > 0) scrollRef.current?.scrollTo({ x: activeIndex * stride, animated: false });
    // Only when the slides or their width change, not on every swipe.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slidesKey, width]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (stride <= SLIDE_GAP) return;
    const index = Math.round(event.nativeEvent.contentOffset.x / stride);
    const birthday = birthdays[Math.min(Math.max(index, 0), count - 1)];
    if (birthday) setActiveId(birthday.person.id);
  };

  const goTo = (index: number) => {
    const target = Math.min(Math.max(index, 0), count - 1);
    scrollRef.current?.scrollTo({ x: target * stride, animated: false });
    const birthday = birthdays[target];
    if (birthday) setActiveId(birthday.person.id);
  };

  return (
    <View style={styles.section}>
      <View style={styles.labelRow}>
        <AppText variant="label" tone="muted" accessibilityRole="header" style={styles.label}>
          Next up
        </AppText>
        <View
          style={styles.dots}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={`${count} birthdays next up`}
          accessibilityValue={{ text: `${activeIndex + 1} of ${count}` }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={({ nativeEvent }) =>
            goTo(activeIndex + (nativeEvent.actionName === "increment" ? 1 : -1))
          }
        >
          {birthdays.map((b, index) => (
            <View
              key={b.person.id}
              style={[styles.dot, index === activeIndex && styles.dotActive]}
            />
          ))}
        </View>
      </View>
      <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        <ScrollView
          ref={scrollRef}
          horizontal
          directionalLockEnabled
          showsHorizontalScrollIndicator={false}
          snapToInterval={stride}
          snapToAlignment="start"
          decelerationRate="fast"
          disableIntervalMomentum
          scrollEventThrottle={32}
          onScroll={handleScroll}
          contentContainerStyle={styles.track}
        >
          {birthdays.map((birthday, index) => (
            <View
              key={birthday.person.id}
              style={{ width }}
              // Only the card in view is read out.
              accessibilityElementsHidden={index !== activeIndex}
              importantForAccessibility={index === activeIndex ? "auto" : "no-hide-descendants"}
            >
              <UpcomingBirthdayRow
                birthday={birthday}
                circle={getCircleForPerson(birthday.person, circles)}
                today={today}
                detail="circle-date"
              />
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // 14 above the label, 8 below it; the label sits 24 from the screen edge.
  section: { marginTop: 14 - space.xl, gap: space.sm },
  label: { paddingLeft: 4 },
  empty: { gap: space.xs, alignItems: "flex-start" },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingRight: 4,
  },
  dots: { flexDirection: "row", alignItems: "center", gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: INACTIVE_DOT },
  dotActive: { backgroundColor: colours.ink },
  track: { gap: SLIDE_GAP },
});
