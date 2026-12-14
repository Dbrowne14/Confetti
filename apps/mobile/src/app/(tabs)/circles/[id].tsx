import { useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { getNextBirthday } from "@confetti/core/birthdays";
import { filterPeopleByCircle, formatPeopleCount } from "@confetti/core/circles";
import { getDaysUntil } from "@confetti/core/dates";
import { PeopleList } from "@/components/circles/PeopleList";
import { ChevronLeftIcon, PlusIcon } from "@/components/icons/Icons";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { SettingsGroup, SettingsRow } from "@/components/ui/Settings";
import { useData } from "@/data/DataProvider";
import { usePullToRefresh } from "@/data/usePullToRefresh";
import { colours, MIN_TOUCH, radius, space } from "@/theme";

const formatNextIn = (days: number) =>
  days === 0 ? "next birthday today" : `next birthday in ${days} day${days === 1 ? "" : "s"}`;

// One circle: its people in date order, then its settings (colour, rename)
// and Delete. Opened from the Circles tab, inside it.
export default function CircleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { circles, people, today, deleteCircle } = useData();
  const [deleting, setDeleting] = useState(false);
  const refreshControl = usePullToRefresh();
  const circle = circles.find((c) => String(c.id) === id);

  if (!circle) {
    return (
      <Screen>
        <BackToCircles />
        {deleting ? null : <EmptyState title="Not found" message="This circle no longer exists." />}
      </Screen>
    );
  }

  const members = filterPeopleByCircle(people, circle.id);
  const next = getNextBirthday(members, today);
  const summary = [
    formatPeopleCount(members.length),
    ...(next ? [formatNextIn(getDaysUntil(next.date, today))] : []),
  ].join(" · ");

  const confirmDelete = () =>
    Alert.alert(
      `Delete ${circle.name}?`,
      members.length === 0
        ? "This circle has no one in it."
        : `${formatPeopleCount(members.length)} will move to Uncategorised. Their birthdays and gift notes are kept.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete circle",
          style: "destructive",
          onPress: async () => {
            setDeleting(true);
            const result = await deleteCircle(circle.id);
            if (!result.success) {
              setDeleting(false);
              Alert.alert("Couldn’t delete", result.error);
              return;
            }
            router.back();
          },
        },
      ],
    );

  return (
    <Screen refreshControl={refreshControl}>
      <View style={styles.header}>
        <BackToCircles />
        <View style={styles.titleRow}>
          <View style={[styles.dot, { backgroundColor: circle.colour }]} />
          <AppText variant="display" accessibilityRole="header" style={styles.title}>
            {circle.name}
          </AppText>
        </View>
        <AppText variant="small" tone="muted">
          {summary}
        </AppText>
      </View>

      <View style={styles.section}>
        <AppText variant="label" tone="muted" accessibilityRole="header">
          Coming up
        </AppText>
        <PeopleList
          people={members}
          circle={circle}
          detail="age"
          emptyMessage="No one in this circle yet."
        />
        <Button
          variant="dashed"
          icon={<PlusIcon size={14} />}
          label="Add someone to this circle"
          onPress={() => router.push({ pathname: "/add-birthday", params: { circleId: circle.id } })}
        />
      </View>

      <SettingsGroup label="Circle settings">
        <SettingsRow
          label="Colour"
          accessory={<View style={[styles.swatch, { backgroundColor: circle.colour }]} />}
          onPress={() => router.push({ pathname: "/circle/colour/[id]", params: { id: circle.id } })}
        />
        <SettingsRow
          label="Rename"
          onPress={() => router.push({ pathname: "/circle/rename/[id]", params: { id: circle.id } })}
        />
      </SettingsGroup>

      <Button label="Delete circle" variant="danger" onPress={confirmDelete} loading={deleting} />
    </Screen>
  );
}

const BackToCircles = () => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel="Back to Circles"
    onPress={() => (router.canGoBack() ? router.back() : router.replace("/circles"))}
    style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
  >
    <View style={styles.backIcon}>
      <ChevronLeftIcon size={14} />
    </View>
    <AppText variant="smallStrong">Circles</AppText>
  </Pressable>
);

const styles = StyleSheet.create({
  header: { gap: space.xs },
  back: {
    minHeight: MIN_TOUCH,
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    alignSelf: "flex-start",
    paddingRight: space.sm,
  },
  backIcon: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    borderRadius: radius.full,
    backgroundColor: colours.surface,
    borderWidth: 1,
    borderColor: colours.line,
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: space.md, marginTop: space.sm },
  dot: { width: 44, height: 44, borderRadius: radius.full },
  title: { flexShrink: 1 },
  section: { gap: space.sm },
  swatch: { width: 16, height: 16, borderRadius: radius.full },
});
