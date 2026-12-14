import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Banner } from "@/components/auth/Banner";
import { PalettePicker } from "@/components/circles/PalettePicker";
import { SheetHeader } from "@/components/navigation/SheetHeader";
import { AppText } from "@/components/ui/AppText";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { useData } from "@/data/DataProvider";

// Pick a circle's colour from the five; a tap saves and closes.
export default function CircleColourSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { circles, editCircle } = useData();
  const circle = circles.find((c) => String(c.id) === id);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!circle) {
    return (
      <Screen variant="modal">
        <SheetHeader title="Colour" />
        <EmptyState title="Not found" message="This circle no longer exists." />
      </Screen>
    );
  }

  const pick = async (colour: string) => {
    if (saving) return;
    if (colour === circle.colour) {
      router.back();
      return;
    }
    setSaving(true);
    setError(null);
    const result = await editCircle(circle.id, {
      name: circle.name,
      colour,
      description: circle.description,
    });
    setSaving(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    router.back();
  };

  return (
    <Screen variant="modal">
      <SheetHeader title="Colour" subtitle={circle.name} />
      {error ? <Banner tone="error" message={error} /> : null}
      <AppText variant="small" tone="muted">
        Marks this circle’s birthdays on the calendar.
      </AppText>
      <PalettePicker value={circle.colour} onChange={pick} disabled={saving} />
    </Screen>
  );
}
