import { router } from "expo-router";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

// Empty state for lists of birthdays, as the web: invite the first birthday,
// or say the selected circle is empty (and offer to add someone to it).
export const NoBirthdays = ({
  hasAnyBirthdays,
  circleId = null,
}: {
  hasAnyBirthdays: boolean;
  circleId?: number | null;
}) => (
  <EmptyState
    title={hasAnyBirthdays ? "No one in this circle yet" : "No birthdays yet"}
    message={hasAnyBirthdays ? undefined : "Add the first one and it’ll show up here."}
    action={
      <Button
        label="Add a birthday"
        variant="secondary"
        fullWidth={false}
        onPress={() =>
          router.push(circleId === null ? "/add-birthday" : { pathname: "/add-birthday", params: { circleId } })
        }
      />
    }
  />
);
