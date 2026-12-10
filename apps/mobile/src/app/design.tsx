import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Redirect, router } from "expo-router";
import { getNextBirthdayDate } from "@confetti/core/birthdays";
import { getCircleForPerson } from "@confetti/core/circles";
import { getIsoDateInTimeZone } from "@confetti/core/dates";
import { BirthdayRow } from "@/components/birthday/BirthdayRow";
import { ChevronRightIcon, PlusIcon } from "@/components/icons/Icons";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { PressableCard } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormSection } from "@/components/ui/FormSection";
import { Pill } from "@/components/ui/Pill";
import { Screen } from "@/components/ui/Screen";
import { TextField } from "@/components/ui/TextField";
import { sampleCircles, samplePeople } from "@/dev/samples";
import { CIRCLE_PALETTE } from "@confetti/core/palette";
import { colours, radius, space } from "@/theme";

// Development-only catalogue of the mobile building blocks, with SAMPLE data,
// for checking the design on a real phone. Not reachable in release builds.
export default function DesignPreview() {
  const [circleId, setCircleId] = useState<number | null>(null);
  if (!__DEV__) return <Redirect href="/" />;

  const today = new Date();
  const todayIso = getIsoDateInTimeZone(
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    today,
  );
  const people =
    circleId === null ? samplePeople : samplePeople.filter((p) => p.circleId === circleId);

  return (
    <Screen variant="stack">
      <FormSection label="Typography">
        <AppText variant="display">Upcoming</AppText>
        <AppText variant="title">Thursday 22 October</AppText>
        <AppText variant="heading">Heading</AppText>
        <AppText>Body text in Geist, the web app’s sans-serif.</AppText>
        <AppText variant="small" tone="muted">Small muted text</AppText>
        <AppText variant="label" tone="muted">Section label</AppText>
      </FormSection>

      <FormSection label="Colours">
        <View style={styles.swatches}>
          {[...Object.values(colours), ...CIRCLE_PALETTE.flatMap((entry) => [entry.colour, entry.tint])].map((value, i) => (
            <View key={`${value}-${i}`} style={[styles.swatch, { backgroundColor: value }]} />
          ))}
        </View>
      </FormSection>

      <FormSection label="Buttons">
        <Button label="Primary" />
        <Button label="Add birthday" variant="accent" icon={<PlusIcon size={12} />} />
        <Button label="Secondary" variant="secondary" />
        <Button label="+ Add another on 22 October" variant="dashed" />
        <Button label="Delete" variant="danger" />
        <Button label="Saving" loading />
      </FormSection>

      <FormSection label="Circle filter (sample)">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
          <Pill label="All" isSelected={circleId === null} onPress={() => setCircleId(null)} />
          {sampleCircles.map((c) => (
            <Pill key={c.id} label={c.name} colour={c.colour} isSelected={circleId === c.id} onPress={() => setCircleId(c.id)} />
          ))}
        </ScrollView>
      </FormSection>

      <FormSection label="Birthdays (sample) · tap to open">
        {people.map((person) => (
          <PressableCard
            key={person.id}
            accessibilityLabel={`Open ${person.firstName}`}
            onPress={() => router.push({ pathname: "/person/[id]", params: { id: String(person.id) } })}
          >
            <BirthdayRow
              person={person}
              circle={getCircleForPerson(person, sampleCircles)}
              occurrenceYear={getNextBirthdayDate(person, today).getFullYear()}
            />
            <ChevronRightIcon colour={colours.muted} />
          </PressableCard>
        ))}
      </FormSection>

      <FormSection label="Fields">
        <TextField label="First name" placeholder="First name" />
        <TextField label="Year" placeholder="Year" error="The year can’t be in the future." />
      </FormSection>

      <FormSection label="Sheets and modals">
        <Button
          label="Open today’s day sheet"
          variant="secondary"
          onPress={() => router.push({ pathname: "/day/[date]", params: { date: todayIso } })}
        />
        <Button label="Open Add birthday" variant="secondary" onPress={() => router.push("/add-birthday")} />
      </FormSection>

      <FormSection label="Empty state">
        <EmptyState title="No birthdays yet" message="Add someone to get started." />
      </FormSection>
    </Screen>
  );
}

const styles = StyleSheet.create({
  swatches: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  swatch: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colours.border,
  },
  pills: { gap: space.sm },
});
