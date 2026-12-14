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
import { colours, fontFamily, MIN_TOUCH, radius, space } from "@/theme";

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

  const addPeople = () =>
    router.push({ pathname: "/circle/add-people/[id]", params: { id: circle.id } });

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
        <View style={styles.labelRow}>
          <AppText variant="label" tone="muted" accessibilityRole="header">
            People
          </AppText>
          {members.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add people to ${circle.name}`}
              onPress={addPeople}
              hitSlop={{ top: 12, bottom: 12 }}
              style={({ pressed }) => [styles.addLink, pressed && { opacity: 0.6 }]}
            >
              <PlusIcon size={12} colour={colours.coral} strokeWidth={2} />
              <AppText style={styles.addLinkText}>Add people</AppText>
            </Pressable>
          ) : null}
        </View>
        {members.length > 0 ? (
          <PeopleList people={members} circle={circle} detail="age" emptyMessage="" />
        ) : (
          <View style={styles.empty}>
            <AppText style={styles.emptyTitle} accessibilityRole="header">
              No one in {circle.name} yet
            </AppText>
            <AppText variant="small" tone="muted" style={styles.emptyText}>
              Add people already in Confetti, or someone new.
            </AppText>
            <Button
              label="Add people"
              icon={<PlusIcon size={14} colour={colours.surface} strokeWidth={2} />}
              fullWidth={false}
              onPress={addPeople}
            />
          </View>
        )}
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
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  addLink: {
    minHeight: MIN_TOUCH,
    flexDirection: "row",
    alignItems: "center",
    gap: space.xs,
    marginVertical: -space.md,
  },
  addLinkText: { fontFamily: fontFamily.bold, fontSize: 14, lineHeight: 18, color: colours.coral },
  empty: {
    alignItems: "center",
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingVertical: space.xxl,
    borderRadius: 20,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "rgba(59,36,25,0.25)",
  },
  emptyTitle: { fontFamily: fontFamily.serif, fontSize: 22, lineHeight: 27, color: colours.ink, textAlign: "center" },
  emptyText: { textAlign: "center", marginBottom: space.xs },
  swatch: { width: 16, height: 16, borderRadius: radius.full },
});
