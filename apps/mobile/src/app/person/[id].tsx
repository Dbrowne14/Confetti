import { useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { getNextBirthdayDate, isLeapDayMoved, LEAP_DAY_NOTE } from "@confetti/core/birthdays";
import { getCircleForPerson } from "@confetti/core/circles";
import { formatDayMonth, getDaysUntil, getWeekdayName } from "@confetti/core/dates";
import { getPersonSchedule, REMINDER_KINDS, REMINDER_LABELS, setPersonReminder } from "@confetti/core/reminders";
import { LIMITS } from "@confetti/core/validation/records";
import type { Person } from "@confetti/core/types";
import { Banner } from "@/components/auth/Banner";
import { BirthdayBadge } from "@/components/birthday/BirthdayRow";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormSection } from "@/components/ui/FormSection";
import { Screen } from "@/components/ui/Screen";
import { SettingsGroup } from "@/components/ui/Settings";
import { SwitchRow } from "@/components/ui/SwitchRow";
import { TextField } from "@/components/ui/TextField";
import { useData } from "@/data/DataProvider";
import { colours, fontFamily, radius, space } from "@/theme";

// A person's profile, as the web's profile drawer: who they are, their next
// birthday, gift notes (saved here), Edit in the header, and Delete.
export default function PersonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { people, circles, today, deletePerson } = useData();
  const person = people.find((p) => String(p.id) === id);
  const [deleting, setDeleting] = useState(false);

  if (!person) {
    return (
      <Screen variant="stack">
        <Stack.Screen options={{ title: "", headerRight: undefined }} />
        {/* Also shown for a moment after deleting, while the screen closes. */}
        {deleting ? null : <EmptyState title="Not found" message="This birthday no longer exists." />}
      </Screen>
    );
  }

  const circle = getCircleForPerson(person, circles);
  const fullName = [person.firstName, person.surname].filter(Boolean).join(" ");
  const next = getNextBirthdayDate(person, today);

  const confirmDelete = () =>
    Alert.alert(
      `Delete ${fullName}?`,
      `Their birthday${person.giftNotes ? " and gift notes" : ""} will be removed from Confetti. This can’t be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete birthday",
          style: "destructive",
          onPress: async () => {
            setDeleting(true);
            const result = await deletePerson(person.id);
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
    <Screen variant="stack" keyboard>
      <Stack.Screen
        options={{
          title: person.firstName,
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => router.push(`/edit-birthday/${person.id}`)}
            >
              <AppText variant="bodyStrong">Edit</AppText>
            </Pressable>
          ),
        }}
      />

      <View style={styles.identity}>
        <BirthdayBadge date={next} circle={circle} size={72} />
        <View style={styles.identityText}>
          <AppText variant="title" accessibilityRole="header">
            {fullName}
          </AppText>
          <AppText variant="body" tone="muted">
            {circle?.name ?? "Uncategorised"}
            {isLeapDayMoved(person, next) ? ` · ${LEAP_DAY_NOTE}` : ""}
          </AppText>
        </View>
      </View>

      <NextBirthday person={person} next={next} days={getDaysUntil(next, today)} />

      <PersonReminders key={`reminders-${person.id}`} person={person} />

      <FormSection label="Gift notes">
        {/* Keyed so another person's profile starts with their own notes. */}
        <GiftNotes key={person.id} person={person} />
      </FormSection>

      <Button
        label={`Delete ${person.firstName}`}
        variant="danger"
        onPress={confirmDelete}
        loading={deleting}
      />
    </Screen>
  );
}

const NextBirthday = ({ person, next, days }: { person: Person; next: Date; days: number }) => (
  <View style={styles.next}>
    <View style={styles.nextText}>
      <AppText variant="label" style={styles.onDarkMuted}>
        Next birthday
      </AppText>
      <AppText variant="heading" style={styles.nextDate}>
        {`${getWeekdayName(next)} ${formatDayMonth(next)}`}
      </AppText>
      {person.birthYear !== null ? (
        <AppText variant="small" style={styles.onDarkMuted}>
          Turns {next.getFullYear() - person.birthYear}
        </AppText>
      ) : null}
    </View>
    {days === 0 ? (
      <AppText style={styles.countdown}>Today</AppText>
    ) : (
      <View style={styles.countdownBox} accessible accessibilityLabel={`${days} day${days === 1 ? "" : "s"} to go`}>
        <AppText style={styles.countdownNumber}>{days}</AppText>
        <AppText variant="label" style={styles.onDarkMuted}>
          day{days === 1 ? "" : "s"} to go
        </AppText>
      </View>
    )}
  </View>
);

// This person's reminders; a choice matching the default schedule is stored
// as "follow the schedule", as on the web.
const PersonReminders = ({ person }: { person: Person }) => {
  const { reminderSettings, updatePersonReminders } = useData();
  const [pending, setPending] = useState<Person["reminders"] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const overrides = pending ?? person.reminders;
  const effective = getPersonSchedule(overrides, reminderSettings.schedule);

  const toggle = async (kind: (typeof REMINDER_KINDS)[number], enabled: boolean) => {
    const next = setPersonReminder(overrides, reminderSettings.schedule, kind, enabled);
    setPending(next);
    setError(null);
    const result = await updatePersonReminders(person.id, next);
    setPending(null);
    if (!result.success) setError(result.error);
  };

  return (
    <View style={styles.notes}>
      {error ? <Banner tone="error" message={error} /> : null}
      <SettingsGroup label="Reminders">
        {REMINDER_KINDS.map((kind) => (
          <SwitchRow
            key={kind}
            title={REMINDER_LABELS[kind].title}
            value={effective[kind]}
            onValueChange={(value) => toggle(kind, value)}
          />
        ))}
      </SettingsGroup>
    </View>
  );
};

// Saved separately from the rest of the birthday, as on the web.
const GiftNotes = ({ person }: { person: Person }) => {
  const { updateGiftNotes } = useData();
  const savedNotes = person.giftNotes ?? "";
  const [notes, setNotes] = useState(savedNotes);
  const [error, setError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const isDirty = notes.trim() !== savedNotes;

  const save = async () => {
    setBusy(true);
    setError(null);
    const result = await updateGiftNotes(person.id, notes);
    setBusy(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setNotes((current) => current.trim());
    setJustSaved(true);
  };

  return (
    <View style={styles.notes}>
      {error ? <Banner tone="error" message={error} /> : null}
      <TextField
        label={`Gift notes for ${person.firstName}`}
        placeholder="Gift ideas, things they’ve mentioned..."
        value={notes}
        onChangeText={(text) => {
          setNotes(text);
          setJustSaved(false);
        }}
        editable={!busy}
        maxLength={LIMITS.giftNotes}
        multiline
      />
      {isDirty || busy ? (
        <View style={styles.notesActions}>
          <Button
            label="Discard"
            variant="secondary"
            fullWidth={false}
            disabled={busy}
            onPress={() => {
              setNotes(savedNotes);
              setError(null);
            }}
          />
          <Button label="Save notes" fullWidth={false} loading={busy} onPress={save} />
        </View>
      ) : justSaved ? (
        <AppText variant="small" tone="muted" accessibilityLiveRegion="polite" style={styles.saved}>
          Saved
        </AppText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  identity: { flexDirection: "row", alignItems: "center", gap: space.lg },
  identityText: { flex: 1, gap: 2 },
  next: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: space.lg,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colours.ink,
  },
  nextText: { flex: 1, gap: space.xs },
  nextDate: { fontFamily: fontFamily.serif, fontSize: 20, lineHeight: 24, color: colours.surface },
  onDarkMuted: { color: colours.surface, opacity: 0.65 },
  countdownBox: { alignItems: "flex-end" },
  countdownNumber: {
    fontFamily: fontFamily.serif,
    fontSize: 36,
    lineHeight: 40,
    color: colours.coral,
    fontVariant: ["tabular-nums"],
  },
  countdown: { fontFamily: fontFamily.serif, fontSize: 24, lineHeight: 28, color: colours.coral },
  notes: { gap: space.sm },
  notesActions: { flexDirection: "row", justifyContent: "flex-end", gap: space.sm },
  saved: { textAlign: "right" },
});
