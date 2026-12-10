import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { getUpcomingBirthdays } from "@confetti/core/birthdays";
import { getCircleForPerson } from "@confetti/core/circles";
import type { Circle, Person } from "@confetti/core/types";
import { TextLink } from "@/components/auth/TextLink";
import { UpcomingBirthdayRow } from "@/components/birthday/UpcomingBirthdayRow";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { space } from "@/theme";

// "NEXT UP" over a single card: the next birthday, with its circle and date.
// The big countdown lives on the person's screen.
export const NextUp = ({
  people,
  circles,
  today,
}: {
  people: Person[];
  circles: Circle[];
  today: Date;
}) => {
  const next = getUpcomingBirthdays(people, today).at(0);
  return (
    <View style={styles.section}>
      <AppText variant="label" tone="muted" accessibilityRole="header" style={styles.label}>
        Next up
      </AppText>
      {next ? (
        <UpcomingBirthdayRow
          birthday={next}
          circle={getCircleForPerson(next.person, circles)}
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

const styles = StyleSheet.create({
  // 14 above the label, 8 below it; the label sits 24 from the screen edge.
  section: { marginTop: 14 - space.xl, gap: space.sm },
  label: { paddingLeft: 4 },
  empty: { gap: space.xs, alignItems: "flex-start" },
});
