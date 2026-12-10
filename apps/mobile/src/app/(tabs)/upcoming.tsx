import { TabHeader } from "@/components/navigation/TabHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";

export default function UpcomingScreen() {
  return (
    <Screen>
      <TabHeader title="Upcoming" />
      <EmptyState title="Coming soon" message="Your next birthdays, grouped by week and month, will appear here." />
    </Screen>
  );
}
