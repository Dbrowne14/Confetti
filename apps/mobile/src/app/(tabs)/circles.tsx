import { TabHeader } from "@/components/navigation/TabHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";

export default function CirclesScreen() {
  return (
    <Screen>
      <TabHeader title="Circles" />
      <EmptyState title="Coming soon" message="Organise people into circles like Family or Friends." />
    </Screen>
  );
}
