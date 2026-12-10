import { useState } from "react";
import { Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { filterPeopleByCircle, formatPeopleCount } from "@confetti/core/circles";
import { CircleForm } from "@/components/circles/CircleForm";
import { PeopleList } from "@/components/circles/PeopleList";
import { PlusIcon } from "@/components/icons/Icons";
import { SheetHeader } from "@/components/navigation/SheetHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormSection } from "@/components/ui/FormSection";
import { Screen } from "@/components/ui/Screen";
import { useData } from "@/data/DataProvider";

// Edit a circle: name and colour, its people, and Delete (its people move to
// Uncategorised; their birthdays and notes are kept).
export default function CircleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { circles, people, deleteCircle } = useData();
  const [deleting, setDeleting] = useState(false);
  const circle = circles.find((c) => String(c.id) === id);

  if (!circle) {
    return (
      <Screen variant="modal">
        <SheetHeader title="Circle" />
        {deleting ? null : <EmptyState title="Not found" message="This circle no longer exists." />}
      </Screen>
    );
  }

  const members = filterPeopleByCircle(people, circle.id);

  const confirmDelete = () =>
    Alert.alert(
      `Delete ${circle.name}?`,
      members.length === 0
        ? "This circle has no one in it."
        : `${formatPeopleCount(members.length)} will move to Uncategorised. Their birthdays and gift notes are kept.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete circle",
          style: "destructive",
          onPress: async () => {
            setDeleting(true);
            const result = await deleteCircle(circle.id);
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
    <Screen variant="modal" keyboard>
      <SheetHeader title={`Edit ${circle.name}`} />
      {/* Keyed so the form restarts if the circle changes underneath it. */}
      <CircleForm key={circle.id} circle={circle} />
      <FormSection label="People">
        <PeopleList
          people={members}
          circle={circle}
          emptyMessage="No one in this circle yet."
          beforeOpen={() => router.back()}
        />
        <Button
          variant="dashed"
          icon={<PlusIcon size={14} />}
          label="Add someone to this circle"
          onPress={() => {
            router.back();
            router.push({ pathname: "/add-birthday", params: { circleId: circle.id } });
          }}
        />
      </FormSection>
      <Button label="Delete circle" variant="danger" onPress={confirmDelete} loading={deleting} />
    </Screen>
  );
}
