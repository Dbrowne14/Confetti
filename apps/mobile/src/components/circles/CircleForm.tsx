import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { circleColours } from "@confetti/core/tokens";
import { isHexColour, LIMITS } from "@confetti/core/validation/records";
import type { Circle } from "@confetti/core/types";
import { Banner } from "@/components/auth/Banner";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { FormSection } from "@/components/ui/FormSection";
import { TextField } from "@/components/ui/TextField";
import { useData } from "@/data/DataProvider";
import { colours, radius, space } from "@/theme";

// The suggested colours first, then more in the same soft range. Any other
// colour can be typed as a hex code (the web's colour picker allows any).
const SWATCHES = [
  ...Object.values(circleColours),
  "#f6b89c", // peach
  "#f4a6a0", // coral pink
  "#9fd3c7", // mint
  "#b7e0f0", // sky
  "#d9c2a7", // sand
  "#e8b4e0", // orchid
  "#c9d98a", // lime
  "#bfc5cf", // slate
  "#f3e39a", // lemon
  "#a9b8e8", // periwinkle
];

// New circle and the details half of Edit circle: name and colour.
export const CircleForm = ({ circle }: { circle?: Circle }) => {
  const { addCircle, editCircle } = useData();
  const [name, setName] = useState(circle?.name ?? "");
  const [colour, setColour] = useState(circle?.colour ?? "");
  const [custom, setCustom] = useState(
    circle && !SWATCHES.includes(circle.colour) ? circle.colour : "",
  );
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const pick = (value: string) => {
    setColour(value);
    setCustom("");
    setError(null);
  };

  const typeCustom = (text: string) => {
    const value = text.startsWith("#") ? text : `#${text}`;
    setCustom(text === "" ? "" : value);
    setError(null);
    if (isHexColour(value)) setColour(value.toLowerCase());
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
      <FormSection label="Colour">
        <AppText variant="small" tone="muted">
          Marks this circle’s birthdays on the calendar.
        </AppText>
        <View style={styles.swatches}>
          {SWATCHES.map((swatch) => (
            <Swatch key={swatch} colour={swatch} isSelected={colour === swatch} onPress={() => pick(swatch)} />
          ))}
        </View>
        <View style={styles.customRow}>
          <View
            style={[
              styles.preview,
              isHexColour(custom) ? { backgroundColor: custom } : styles.previewEmpty,
            ]}
          />
          <View style={styles.customField}>
            <TextField
              label="Custom colour, as a hex code"
              placeholder="Custom: #a7c5e9"
              value={custom}
              onChangeText={typeCustom}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={7}
            />
          </View>
        </View>
      </FormSection>
      <Button label={circle ? "Save changes" : "Create circle"} onPress={save} loading={busy} />
    </>
  );
};

const Swatch = ({ colour, isSelected, onPress }: { colour: string; isSelected: boolean; onPress: () => void }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={`Colour ${colour}`}
    accessibilityState={{ selected: isSelected }}
    onPress={onPress}
    hitSlop={4}
    style={[styles.swatchRing, isSelected && styles.swatchRingSelected]}
  >
    <View style={[styles.swatch, { backgroundColor: colour }]} />
  </Pressable>
);

const styles = StyleSheet.create({
  swatches: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  swatchRing: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  swatchRingSelected: { borderColor: colours.ink },
  swatch: { width: 34, height: 34, borderRadius: radius.full },
  customRow: { flexDirection: "row", alignItems: "center", gap: space.md },
  preview: { width: 34, height: 34, borderRadius: radius.full, marginHorizontal: 5 },
  previewEmpty: { borderWidth: 2, borderStyle: "dashed", borderColor: colours.border },
  customField: { flex: 1 },
});
