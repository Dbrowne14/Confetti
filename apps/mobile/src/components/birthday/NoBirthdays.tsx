import { router } from "expo-router";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

// Empty state for the birthday list: invite the first birthday.
export const NoBirthdays = () => (
  <EmptyState
    title="No birthdays yet"
    message="Add the first one and it’ll show up here."
    action={
      <Button
        label="Add a birthday"
        variant="secondary"
        fullWidth={false}
        onPress={() => router.push("/add-birthday")}
      />
    }
  />
);
