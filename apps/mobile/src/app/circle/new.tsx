import { CircleForm } from "@/components/circles/CircleForm";
import { SheetHeader } from "@/components/navigation/SheetHeader";
import { Screen } from "@/components/ui/Screen";

export default function NewCircleScreen() {
  return (
    <Screen variant="modal" keyboard>
      <SheetHeader
        title="New circle"
        subtitle="Name it and give it a colour. You can add people once it’s created."
      />
      <CircleForm />
    </Screen>
  );
}
