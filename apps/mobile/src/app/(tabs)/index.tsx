import { router } from "expo-router";
import { TabHeader } from "@/components/navigation/TabHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";

export default function CalendarScreen() {
  return (
    <Screen>
      <TabHeader subtitle="Every birthday that matters, sorted your way." />
      <EmptyState
        title="Your calendar is on its way"
        message="The month view, circle filters and your birthdays arrive once sign-in is built."
        action={
          <Button label="Add birthday" variant="accent" onPress={() => router.push("/add-birthday")} />
        }
      />
    </Screen>
  );
}
