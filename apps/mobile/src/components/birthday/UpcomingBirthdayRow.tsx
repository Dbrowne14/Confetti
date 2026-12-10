import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { formatDaysAway, SOON_THRESHOLD_DAYS, type UpcomingBirthday } from "@confetti/core/birthdays";
import { getDaysUntil } from "@confetti/core/dates";
import type { Circle } from "@confetti/core/types";
import { AppText } from "@/components/ui/AppText";
import { PressableCard } from "@/components/ui/Card";
import { colours, radius, space } from "@/theme";
import { BirthdayRow } from "./BirthdayRow";

// A birthday with its countdown ("Tomorrow", "In 5 days"); opens the profile.
// `beforeOpen` lets a sheet close itself before the profile is pushed.
export const UpcomingBirthdayRow = ({
  birthday,
  circle,
  today,
  beforeOpen,
}: {
  birthday: UpcomingBirthday;
  circle: Circle | undefined;
  today: Date;
  beforeOpen?: () => void;
}) => {
  const daysAway = getDaysUntil(birthday.date, today);
  const isSoon = daysAway < SOON_THRESHOLD_DAYS;
  return (
    <PressableCard
      onPress={() => {
        beforeOpen?.();
        router.push(`/person/${birthday.person.id}`);
      }}
    >
      <BirthdayRow person={birthday.person} circle={circle} occurrenceYear={birthday.date.getFullYear()} />
      <View style={[styles.days, isSoon ? styles.soon : styles.later]}>
        <AppText variant="caption" style={styles.daysText}>
          {formatDaysAway(daysAway)}
        </AppText>
      </View>
    </PressableCard>
  );
};

const styles = StyleSheet.create({
  days: { borderRadius: radius.sm, paddingHorizontal: space.sm, paddingVertical: space.xs },
  soon: { backgroundColor: colours.coral },
  later: { backgroundColor: colours.active },
  daysText: { color: colours.ink, fontVariant: ["tabular-nums"] },
});
