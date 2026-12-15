import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { getUpcomingBirthdays } from "@confetti/core/birthdays";
import { formatPeopleCount, getCircleForPerson } from "@confetti/core/circles";
import { searchPeople } from "@confetti/core/search";
import { groupUpcomingEntries } from "@confetti/core/upcoming";
import { OwnBirthdayRow } from "@/components/ownBirthday/OwnBirthdayCards";
import { useOwnBirthday } from "@/data/OwnBirthdayProvider";
import { NoBirthdays } from "@/components/birthday/NoBirthdays";
import { UpcomingBirthdayRow } from "@/components/birthday/UpcomingBirthdayRow";
import { SearchIcon } from "@/components/icons/Icons";
import { TabHeader } from "@/components/navigation/TabHeader";
import { AppText } from "@/components/ui/AppText";
import { IconButton } from "@/components/ui/IconButton";
import { Screen } from "@/components/ui/Screen";
import { SearchField } from "@/components/ui/SearchField";
import { useData } from "@/data/DataProvider";
import { DataState } from "@/data/DataState";
import { usePullToRefresh } from "@/data/usePullToRefresh";
import { space } from "@/theme";

// Every birthday in date order, grouped This week / later this month /
// month by month, with a countdown on each. The search button swaps the
// header for a search field that finds people by name as you type.
export default function UpcomingScreen() {
  const { people, circles, today } = useData();
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const refreshControl = usePullToRefresh();

  const cancelSearch = () => {
    setQuery("");
    setSearching(false);
  };

  const matches = query.trim() ? getUpcomingBirthdays(searchPeople(people, query), today) : [];
  const upcoming = getUpcomingBirthdays(people, today);
  // Your own birthday sits in date order (Phase 7.9), never in search.
  const { status: own } = useOwnBirthday();

  const card = (birthday: (typeof upcoming)[number], highlight?: string) => (
    <UpcomingBirthdayRow
      key={birthday.person.id}
      birthday={birthday}
      circle={getCircleForPerson(birthday.person, circles)}
      today={today}
      highlight={highlight}
    />
  );

  return (
    <Screen refreshControl={searching ? undefined : refreshControl}>
      {searching ? (
        <SearchField value={query} onChangeText={setQuery} onCancel={cancelSearch} />
      ) : (
        <TabHeader
          title="Upcoming"
          accessory={
            <IconButton accessibilityLabel="Search birthdays" variant="plain" onPress={() => setSearching(true)}>
              <SearchIcon size={20} />
            </IconButton>
          }
        />
      )}
      <DataState>
        {searching ? (
          query.trim() ? (
            <View style={styles.group}>
              <AppText
                variant="label"
                tone="muted"
                accessibilityRole="header"
                accessibilityLiveRegion="polite"
              >
                {formatPeopleCount(matches.length)}
              </AppText>
              {matches.length === 0 ? (
                <AppText tone="muted">No one matches “{query.trim()}”.</AppText>
              ) : (
                matches.map((birthday) => card(birthday, query))
              )}
            </View>
          ) : null
        ) : (
          <>
            {Array.from(groupUpcomingEntries(upcoming, own?.date ?? null, today), ([label, entries]) => (
              <View key={label} style={styles.group}>
                <AppText variant="label" tone="muted" accessibilityRole="header">
                  {label}
                </AppText>
                {entries.map((entry) =>
                  entry.kind === "own" && own ? (
                    <OwnBirthdayRow key="own" status={own} />
                  ) : entry.kind === "person" ? (
                    card(entry.birthday)
                  ) : null,
                )}
              </View>
            ))}
            {upcoming.length === 0 ? <NoBirthdays /> : null}
          </>
        )}
      </DataState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: space.sm },
});
