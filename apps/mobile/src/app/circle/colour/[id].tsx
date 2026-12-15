import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Banner } from "@/components/auth/Banner";
import { PalettePicker } from "@/components/circles/PalettePicker";
import { SheetHeader } from "@/components/navigation/SheetHeader";
import { AppText } from "@/components/ui/AppText";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { useData } from "@/data/DataProvider";
import { formatEditColourNote, type CircleColourKey } from "@confetti/core/palette";

// Pick a circle's colour from the ten; tapping a free colour (or its own)
// saves and closes. Taken colours explain who has them.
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

  const pick = async (colour: CircleColourKey) => {
    if (saving) return;
    // Its own colour: nothing to save unless it's a flagged circle claiming
    // its colour back now that it's free (editCircle works that out).
    if (colour === circle.colourKey && !circle.needsColour) {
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
      <PalettePicker
        value={circle.colourKey}
        onChange={pick}
        circles={circles}
        editing={circle}
        disabled={saving}
      />
      <AppText variant="small" tone="muted">
        {formatEditColourNote(circle, circles)}
      </AppText>
    </Screen>
  );
}
