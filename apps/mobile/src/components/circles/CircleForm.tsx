import { useState } from "react";
import { router } from "expo-router";
import { countFreeColours, formatFreeColours, type CircleColourKey } from "@confetti/core/palette";
import { LIMITS } from "@confetti/core/validation/records";
import type { Circle } from "@confetti/core/types";
import { Banner } from "@/components/auth/Banner";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { FormSection } from "@/components/ui/FormSection";
import { TextField } from "@/components/ui/TextField";
import { useData } from "@/data/DataProvider";
import { PalettePicker } from "./PalettePicker";

// New circle, step 1 (name and a free colour; step 2 adds people), or
// Rename for an existing circle (name only; its colour has its own picker).
export const CircleForm = ({ circle }: { circle?: Circle }) => {
  const { circles, addCircle, editCircle } = useData();
  const [name, setName] = useState(circle?.name ?? "");
  const [colour, setColour] = useState<CircleColourKey | "">(circle?.colourKey ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const pick = (value: CircleColourKey) => {
    setColour(value);
    setError(null);
  };

  const save = async () => {
    if (busy) return;
    const input = { name, colour, description: circle?.description ?? null };
    setBusy(true);
    if (circle) {
      const result = await editCircle(circle.id, input);
      setBusy(false);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.back();
      return;
    }
    const result = await addCircle(input);
    setBusy(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    // The circle exists now; step 2 (or "Skip for now") opens its screen.
    router.replace({ pathname: "/circle/pick/[id]", params: { id: result.id, step: "new" } });
  };

  return (
    <>
      {error ? <Banner tone="error" message={error} /> : null}
      <FormSection label="Name">
        <TextField
          label="Circle name"
          placeholder="Family, Work, Book club…"
          value={name}
          onChangeText={(text) => {
            setName(text);
            setError(null);
          }}
          maxLength={LIMITS.circleName}
          autoCapitalize="words"
          returnKeyType="done"
          autoFocus={!circle}
        />
      </FormSection>
      {circle ? null : (
        <FormSection
          label="Colour"
          action={
            <AppText variant="caption" tone="muted">
              {formatFreeColours(countFreeColours(circles))}
            </AppText>
          }
        >
          <AppText variant="small" tone="muted">
            Marks this circle’s birthdays on the calendar.
          </AppText>
          <PalettePicker value={colour} onChange={pick} circles={circles} />
        </FormSection>
      )}
      <Button label={circle ? "Save" : "Next: add people"} onPress={save} loading={busy} />
    </>
  );
};
