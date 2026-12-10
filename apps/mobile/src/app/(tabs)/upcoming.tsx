import { StyleSheet, View } from "react-native";
import { getUpcomingBirthdays } from "@confetti/core/birthdays";
import { getCircleForPerson } from "@confetti/core/circles";
import { groupUpcomingBirthdays } from "@confetti/core/upcoming";
import { NoBirthdays } from "@/components/birthday/NoBirthdays";
import { UpcomingBirthdayRow } from "@/components/birthday/UpcomingBirthdayRow";
import { TabHeader } from "@/components/navigation/TabHeader";
import { AppText } from "@/components/ui/AppText";
import { Screen } from "@/components/ui/Screen";
import { useData } from "@/data/DataProvider";
import { DataState } from "@/data/DataState";
import { usePullToRefresh } from "@/data/usePullToRefresh";
import { space } from "@/theme";

// Every birthday in date order, grouped This week / This month / Next month /
// later months, with a countdown on each (the shared core groups them).
export default function UpcomingScreen() {
  const { people, circles, today } = useData();
  const upcoming = getUpcomingBirthdays(people, today);

  return (
    <Screen refreshControl={usePullToRefresh()}>
      <TabHeader title="Upcoming" />
      <DataState>
        {upcoming.length === 0 ? (
          <NoBirthdays />
        ) : (
          Array.from(groupUpcomingBirthdays(upcoming, today), ([label, group]) => (
            <View key={label} style={styles.group}>
              <AppText variant="label" tone="muted" accessibilityRole="header">
                {label}
              </AppText>
              {group.birthdays.map((birthday) => (
                <UpcomingBirthdayRow
                  key={birthday.person.id}
                  birthday={birthday}
                  circle={getCircleForPerson(birthday.person, circles)}
                  today={today}
                />
              ))}
            </View>
          ))
        )}
      </DataState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: space.sm },
});
