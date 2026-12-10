import { useState } from "react";
import { router } from "expo-router";
import { LIMITS } from "@confetti/core/validation/records";
import type { Circle } from "@confetti/core/types";
import { Banner } from "@/components/auth/Banner";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { FormSection } from "@/components/ui/FormSection";
import { TextField } from "@/components/ui/TextField";
import { useData } from "@/data/DataProvider";
import { PalettePicker } from "./PalettePicker";

// New circle (name and one of the five palette colours), or Rename for an
// existing circle (name only; its colour has its own picker).
export const CircleForm = ({ circle }: { circle?: Circle }) => {
  const { addCircle, editCircle } = useData();
  const [name, setName] = useState(circle?.name ?? "");
  const [colour, setColour] = useState(circle?.colour ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const pick = (value: string) => {
    setColour(value);
    setError(null);
  };

  const save = async () => {
    if (busy) return;
    const input = { name, colour, description: circle?.description ?? null };
    setBusy(true);
    const result = circle ? await editCircle(circle.id, input) : await addCircle(input);
    setBusy(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    router.back();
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
        <FormSection label="Colour">
          <AppText variant="small" tone="muted">
            Marks this circle’s birthdays on the calendar.
          </AppText>
          <PalettePicker value={colour} onChange={pick} />
        </FormSection>
      )}
      <Button label={circle ? "Save" : "Create circle"} onPress={save} loading={busy} />
    </>
  );
};
