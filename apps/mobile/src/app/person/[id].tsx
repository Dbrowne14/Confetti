import { Stack, useLocalSearchParams } from "expo-router";
import { getNextBirthdayDate } from "@confetti/core/birthdays";
import { getCircleForPerson } from "@confetti/core/circles";
import { BirthdayRow } from "@/components/birthday/BirthdayRow";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { sampleCircles, samplePeople } from "@/dev/samples";

// Pushed profile screen (native header, swipe back). Shows sample people from
// the design preview until real data arrives in Phase 6.
export default function PersonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const person = samplePeople.find((p) => String(p.id) === id);

  if (!person) {
    return (
      <Screen variant="stack">
        <EmptyState title="Not found" message="This birthday no longer exists." />
      </Screen>
    );
  }

  const circle = getCircleForPerson(person, sampleCircles);
  const next = getNextBirthdayDate(person, new Date());
  return (
    <Screen variant="stack">
      <Stack.Screen options={{ title: person.firstName }} />
      <Card>
        <BirthdayRow person={person} circle={circle} occurrenceYear={next.getFullYear()} />
      </Card>
      <EmptyState title="Profile details" message="Gift notes, reminders and editing arrive in a later phase." />
    </Screen>
  );
}
