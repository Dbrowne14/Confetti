import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { getNextBirthday } from "@confetti/core/birthdays";
import { getCircleForPerson } from "@confetti/core/circles";
import { getDaysUntil } from "@confetti/core/dates";
import type { Circle, Person } from "@confetti/core/types";
import { BirthdayRow } from "@/components/birthday/BirthdayRow";
import { AppText } from "@/components/ui/AppText";
import { PressableCard } from "@/components/ui/Card";
import { colours, fontFamily, radius, space } from "@/theme";
import { TextLink } from "@/components/auth/TextLink";

// The next birthday (in the selected circle), with its countdown.
export const NextUp = ({
  people,
  circles,
  today,
  hasAnyBirthdays,
  circleId,
}: {
  people: Person[];
  circles: Circle[];
  today: Date;
  hasAnyBirthdays: boolean;
  circleId: number | null;
}) => {
  const next = getNextBirthday(people, today);
  return (
    <View style={styles.card}>
      <AppText variant="label" tone="muted" accessibilityRole="header">
        Next up
      </AppText>
      {next ? (
        <PressableCard onPress={() => router.push(`/person/${next.person.id}`)}>
          <BirthdayRow
            person={next.person}
            circle={getCircleForPerson(next.person, circles)}
            occurrenceYear={next.date.getFullYear()}
          />
          <Countdown days={getDaysUntil(next.date, today)} />
        </PressableCard>
      ) : (
        <View style={styles.empty}>
          <AppText variant="body" tone="muted">
            {hasAnyBirthdays
              ? "No one in this circle yet."
              : "No birthdays yet. Add the first one and it’ll show up here."}
          </AppText>
          <TextLink
            label="Add a birthday"
            onPress={() =>
              router.push(circleId === null ? "/add-birthday" : { pathname: "/add-birthday", params: { circleId } })
            }
          />
        </View>
      )}
    </View>
  );
};

const Countdown = ({ days }: { days: number }) =>
  days === 0 ? (
    <AppText variant="bodyStrong" style={styles.today}>
      Today
    </AppText>
  ) : (
    <View style={styles.countdown} accessible accessibilityLabel={`${days} day${days === 1 ? "" : "s"} away`}>
      <AppText style={styles.number}>{days}</AppText>
      <AppText variant="label" tone="muted">
        day{days === 1 ? "" : "s"}
      </AppText>
    </View>
  );

const styles = StyleSheet.create({
  card: { backgroundColor: colours.surface, borderRadius: radius.xl, padding: space.md, gap: space.sm },
  empty: { gap: space.xs, alignItems: "flex-start", paddingBottom: space.xs },
  countdown: { alignItems: "flex-end" },
  number: {
    fontFamily: fontFamily.bold,
    fontSize: 24,
    lineHeight: 28,
    color: colours.ink,
    fontVariant: ["tabular-nums"],
  },
  today: { color: colours.ink },
});
