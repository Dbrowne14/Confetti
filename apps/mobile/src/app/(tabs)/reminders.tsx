import { TabHeader } from "@/components/navigation/TabHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";

export default function RemindersScreen() {
  return (
    <Screen>
      <TabHeader title="Reminders" />
      <EmptyState title="Coming soon" message="Choose when Confetti reminds you about birthdays." />
    </Screen>
  );
}
