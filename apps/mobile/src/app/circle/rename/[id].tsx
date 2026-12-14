import { useLocalSearchParams } from "expo-router";
import { CircleForm } from "@/components/circles/CircleForm";
import { SheetHeader } from "@/components/navigation/SheetHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { useData } from "@/data/DataProvider";

// Rename a circle.
export default function RenameCircleSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { circles } = useData();
  const circle = circles.find((c) => String(c.id) === id);
  return (
    <Screen variant="modal" keyboard>
      <SheetHeader title="Rename" subtitle={circle?.name} />
      {circle ? (
        // Keyed so the form restarts if the circle changes underneath it.
        <CircleForm key={circle.id} circle={circle} />
      ) : (
        <EmptyState title="Not found" message="This circle no longer exists." />
      )}
    </Screen>
  );
}
