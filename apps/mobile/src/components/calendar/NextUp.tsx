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
import { isOwnBirthdayNext } from "@confetti/core/ownBirthday";
import { OwnBirthdayCard, OwnBirthdayGreeting } from "@/components/ownBirthday/OwnBirthdayCards";
import { useOwnBirthday } from "@/data/OwnBirthdayProvider";
import { colours, space } from "@/theme";

type Slide = { key: string; node: React.ReactNode };

// Space between carousel cards while swiping.
const SLIDE_GAP = space.sm;
// Ink at 20%, as the web's inactive dots.
const INACTIVE_DOT = "rgba(59,36,25,0.2)";

// "NEXT UP" over a single card: the next birthday, with its circle and date.
// When several people share that date, the cards swipe sideways with dots
// beside the label. The big countdown lives on the person's screen. Your
// own birthday shows only when it really is next (alongside anyone on the
// same day); on the day it's a greeting above instead.
export const NextUp = ({
  people,
  circles,
  today,
}: {
  people: Person[];
  circles: Circle[];
  today: Date;
}) => {
  const { status } = useOwnBirthday();
  const next = getNextBirthdays(people, today);
  const slides: Slide[] = [
    ...(isOwnBirthdayNext(status, next) && !status.isToday
      ? [{ key: "own", node: <OwnBirthdayCard status={status} /> }]
      : []),
    ...next.map((birthday) => ({ key: `person-${birthday.person.id}`, node: personCard(birthday, circles, today) })),
  ];
  const first = slides.at(0);
  const greeting = status?.isToday ? <OwnBirthdayGreeting status={status} /> : null;
  if (slides.length > 1) {
    return (
      <>
        {greeting}
        <NextUpCarousel slides={slides} />
      </>
    );
  }
  return (
    <>
    {greeting}
    <View style={styles.section}>
      <AppText variant="label" tone="muted" accessibilityRole="header" style={styles.label}>
        Next up
      </AppText>
      {first ? (
        first.node
      ) : (
        <Card style={styles.empty}>
          <AppText variant="body" tone="muted">
            No birthdays yet. Add the first one and it’ll show up here.
          </AppText>
          <TextLink label="Add a birthday" onPress={() => router.push("/add-birthday")} />
        </Card>
      )}
    </View>
    </>
  );
};

const personCard = (birthday: UpcomingBirthday, circles: Circle[], today: Date) => (
  <UpcomingBirthdayRow
    birthday={birthday}
    circle={getCircleForPerson(birthday.person, circles)}
    today={today}
    detail="circle-date"
  />
);

// A paged horizontal scroller (one card per page, snapping, never advancing
// on its own). iOS locks each drag to one direction, so vertical scrolling and
// pull-to-refresh still work. Screen readers use the dots as an adjustable
// control instead of swiping.
const NextUpCarousel = ({ slides }: { slides: Slide[] }) => {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [width, setWidth] = useState(0);
  // Tracked by card, so the same card stays in view when the list changes
  // (an add, edit or delete); otherwise back to the first.
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const found = slides.findIndex((slide) => slide.key === activeKey);
  const activeIndex = found === -1 ? 0 : found;
  const count = slides.length;
  const stride = width + SLIDE_GAP;
  const slidesKey = slides.map((slide) => slide.key).join(",");

  // Keep the scroll position on the active person when the slides change.
  useEffect(() => {
    if (width > 0) scrollRef.current?.scrollTo({ x: activeIndex * stride, animated: false });
    // Only when the slides or their width change, not on every swipe.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slidesKey, width]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (stride <= SLIDE_GAP) return;
    const index = Math.round(event.nativeEvent.contentOffset.x / stride);
    const slide = slides[Math.min(Math.max(index, 0), count - 1)];
    if (slide) setActiveKey(slide.key);
  };

  const goTo = (index: number) => {
    const target = Math.min(Math.max(index, 0), count - 1);
    scrollRef.current?.scrollTo({ x: target * stride, animated: false });
    const slide = slides[target];
    if (slide) setActiveKey(slide.key);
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
          {slides.map((slide, index) => (
            <View
              key={slide.key}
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
          {slides.map((slide, index) => (
            <View
              key={slide.key}
              style={{ width }}
              // Only the card in view is read out.
              accessibilityElementsHidden={index !== activeIndex}
              importantForAccessibility={index === activeIndex ? "auto" : "no-hide-descendants"}
            >
              {slide.node}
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
