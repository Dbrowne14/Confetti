import { useLocalSearchParams } from "expo-router";
import { BirthdayForm } from "@/components/birthday/BirthdayForm";
import { SheetHeader } from "@/components/navigation/SheetHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { useData } from "@/data/DataProvider";

export default function EditBirthdayScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { people } = useData();
  const person = people.find((p) => String(p.id) === id);
  if (!person) {
    return (
      <Screen variant="modal">
        <SheetHeader title="Edit birthday" />
        <EmptyState title="Not found" message="This birthday no longer exists." />
      </Screen>
    );
  }
  return <BirthdayForm person={person} />;
}
