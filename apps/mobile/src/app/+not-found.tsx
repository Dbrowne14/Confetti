import { router } from "expo-router";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";

export default function NotFound() {
  return (
    <Screen variant="modal">
      <EmptyState
        title="Page not found"
        message="That link doesn't lead anywhere in Confetti."
        action={<Button label="Go to Calendar" onPress={() => router.replace("/")} />}
      />
    </Screen>
  );
}
