import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { formatDaysAway, SOON_THRESHOLD_DAYS, type UpcomingBirthday } from "@confetti/core/birthdays";
import { getDaysUntil } from "@confetti/core/dates";
import type { Circle } from "@confetti/core/types";
import { AppText } from "@/components/ui/AppText";
import { PressableCard } from "@/components/ui/Card";
import { colours, fontFamily, radius, space } from "@/theme";
import { BirthdayRow, type BirthdayDetail } from "./BirthdayRow";

const LATER_PILL = "#ede4d6";

// The standard birthday card: disc, name, detail and countdown pill (coral
// within a week: "in 1 day"; grey after: "22d"). Opens the profile.
// `beforeOpen` lets a sheet close itself before the profile is pushed.
export const UpcomingBirthdayRow = ({
  birthday,
  circle,
  today,
  detail,
  highlight,
  beforeOpen,
}: {
  birthday: UpcomingBirthday;
  circle: Circle | undefined;
  today: Date;
  detail?: BirthdayDetail;
  highlight?: string;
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
      <BirthdayRow
        person={birthday.person}
        circle={circle}
        date={birthday.date}
        detail={detail}
        highlight={highlight}
      />
      <View style={[styles.days, isSoon ? styles.soon : styles.later]}>
        <AppText style={styles.daysText} maxFontSizeMultiplier={1.3}>
          {formatDaysAway(daysAway)}
        </AppText>
      </View>
    </PressableCard>
  );
};

const styles = StyleSheet.create({
  days: { borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: space.xs },
  soon: { backgroundColor: colours.coral },
  later: { backgroundColor: LATER_PILL },
  daysText: {
    fontFamily: fontFamily.bold,
    fontSize: 12,
    lineHeight: 16,
    color: colours.ink,
    fontVariant: ["tabular-nums"],
  },
});
