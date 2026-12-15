import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { filterPeopleByCircle, formatPeopleCount } from "@confetti/core/circles";
import type { Circle, Person } from "@confetti/core/types";
import { countFreeColours } from "@confetti/core/palette";
import { AllColoursUsed, ColourClashes } from "@/components/circles/ColourNotices";
import { PeopleInitials } from "@/components/circles/PeopleInitials";
import { ChevronRightIcon, PlusIcon } from "@/components/icons/Icons";
import { TabHeader } from "@/components/navigation/TabHeader";
import { AppText } from "@/components/ui/AppText";
import { Screen } from "@/components/ui/Screen";
import { useData } from "@/data/DataProvider";
import { DataState } from "@/data/DataState";
import { usePullToRefresh } from "@/data/usePullToRefresh";
import { colours, radius, space } from "@/theme";

// A card per circle (two to a row), New circle, then Uncategorised: the
// people with no circle, as the web's Circles page.
export default function CirclesScreen() {
  const { people, circles } = useData();
  const uncategorised = people.filter((person) => person.circleId === null);
  const freeColours = countFreeColours(circles);

  return (
    <Screen refreshControl={usePullToRefresh()}>
      <TabHeader
        title="Circles"
        subtitle="Each circle owns a colour. That colour is how the calendar reads."
      />
      <DataState>
        <View style={styles.grid}>
          {circles.map((circle) => (
            <CircleCard key={circle.id} circle={circle} people={filterPeopleByCircle(people, circle.id)} />
          ))}
          {freeColours > 0 ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/circle/new")}
              style={({ pressed }) => [styles.card, styles.newCard, pressed && styles.pressed]}
            >
              <PlusIcon size={16} />
              <AppText variant="bodyStrong">New circle</AppText>
            </Pressable>
          ) : (
            <AllColoursUsed />
          )}
        </View>
        <ColourClashes circles={circles} freeColours={freeColours} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Uncategorised, ${formatPeopleCount(uncategorised.length)} with no circle yet`}
          onPress={() => router.push("/uncategorised")}
          style={({ pressed }) => [styles.uncategorised, pressed && styles.pressed]}
        >
          <View style={styles.dashedDot} />
          <View style={styles.uncategorisedText}>
            <AppText variant="bodyStrong">Uncategorised</AppText>
            <AppText variant="small" tone="muted" numberOfLines={1}>
              {formatPeopleCount(uncategorised.length)} with no circle yet
            </AppText>
          </View>
          <AppText variant="smallStrong">Sort</AppText>
          <ChevronRightIcon size={14} />
        </Pressable>
      </DataState>
    </Screen>
  );
}

const CircleCard = ({ circle, people }: { circle: Circle; people: Person[] }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={`${circle.name}, ${formatPeopleCount(people.length)}`}
    accessibilityHint="Opens the circle"
    onPress={() => router.push(`/circles/${circle.id}`)}
    style={({ pressed }) => [styles.card, pressed && styles.pressed]}
  >
    <View style={[styles.colour, { backgroundColor: circle.colour }]} />
    <View>
      <AppText variant="bodyStrong" numberOfLines={1}>
        {circle.name}
      </AppText>
      <AppText variant="small" tone="muted">
        {formatPeopleCount(people.length)}
      </AppText>
    </View>
    <View style={styles.initials}>
      {people.length > 0 ? (
        <PeopleInitials people={people} colour={circle.colour} />
      ) : (
        <AppText variant="caption" tone="muted">
          No one yet
        </AppText>
      )}
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: space.md },
  card: {
    width: "47.5%",
    flexGrow: 1,
    minHeight: 150,
    padding: space.lg,
    gap: space.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colours.border,
    backgroundColor: colours.surface,
  },
  newCard: {
    alignItems: "center",
    justifyContent: "center",
    gap: space.sm,
    borderStyle: "dashed",
    borderColor: colours.muted,
    backgroundColor: "transparent",
  },
  pressed: { backgroundColor: colours.active },
  colour: { width: 28, height: 28, borderRadius: radius.full },
  initials: { marginTop: "auto", minHeight: 28, justifyContent: "center" },
  uncategorised: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colours.active,
  },
  dashedDot: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colours.muted,
  },
  uncategorisedText: { flex: 1, minWidth: 0 },
});
