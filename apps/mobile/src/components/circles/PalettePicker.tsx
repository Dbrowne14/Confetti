import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Line } from "react-native-svg";
import {
  formatTakenHint,
  getAvailableColours,
  type CircleColourKey,
} from "@confetti/core/palette";
import type { Circle } from "@confetti/core/types";
import { AppText } from "@/components/ui/AppText";
import { colours, radius, space } from "@/theme";

const SWATCH = 46;
const GAP = 3; // page-colour gap between a selected swatch and its ring
const RING = 2;

// The ten circle colours, 5 × 2, as a radio group. One colour per circle:
// colours other circles use stay visible, faded and crossed through with
// the owner's name; tapping one explains why instead of selecting it. No
// colour names on screen (owner decision, 15 Dec 2026); VoiceOver reads them.
// Editing (`editing`), the circle's own colour is "Current" and always
// selectable.
export const PalettePicker = ({
  value,
  onChange,
  circles,
  editing,
  disabled = false,
}: {
  value: CircleColourKey | "";
  onChange: (key: CircleColourKey) => void;
  circles: Circle[];
  editing?: Circle;
  disabled?: boolean;
}) => {
  const [hint, setHint] = useState<string | null>(null);
  const entries = getAvailableColours(circles, editing?.id).map((entry) =>
    // A flagged circle's colour is shown as its own even while the circle
    // that kept it still holds it, so renaming it saves.
    editing && entry.key === editing.colourKey ? { ...entry, status: "current" as const } : entry,
  );

  return (
    <View style={styles.wrap}>
      <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="Circle colour">
        {entries.map((entry) => {
          const isSelected = value === entry.key;
          const isTaken = entry.status === "taken";
          // Only what the swatch can't show: who has a taken colour, and
          // which is the circle's own. Colour names are for screen readers.
          const note = isTaken ? entry.takenBy : entry.status === "current" ? "Current" : null;
          return (
            <Pressable
              key={entry.key}
              accessibilityRole="radio"
              accessibilityLabel={
                isTaken
                  ? `${entry.name}, used by ${entry.takenBy}`
                  : entry.status === "current"
                    ? `${entry.name}, current`
                    : entry.name
              }
              accessibilityState={{ checked: isSelected, disabled: disabled || isTaken }}
              disabled={disabled}
              onPress={() => {
                if (isTaken) {
                  setHint(formatTakenHint(entry.name, entry.takenBy));
                  return;
                }
                setHint(null);
                onChange(entry.key);
              }}
              style={styles.cell}
            >
              <View style={[styles.ring, isSelected && styles.ringSelected]}>
                <View style={[styles.swatch, { backgroundColor: entry.colour }, isTaken && styles.taken]}>
                  {isTaken ? (
                    <Svg width={SWATCH} height={SWATCH} viewBox="0 0 46 46">
                      <Line x1={9} y1={37} x2={37} y2={9} stroke={colours.ink} strokeWidth={2} strokeLinecap="round" />
                    </Svg>
                  ) : null}
                </View>
              </View>
              <AppText variant="caption" tone="muted" style={styles.note} numberOfLines={2}>
                {note ?? " "}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {hint ? (
        <View style={styles.hint} accessibilityLiveRegion="polite">
          <AppText variant="small">{hint}</AppText>
        </View>
      ) : null}
    </View>
  );
};

const OUTER = SWATCH + (GAP + RING) * 2;

const styles = StyleSheet.create({
  wrap: { gap: space.md },
  grid: { flexDirection: "row", flexWrap: "wrap", rowGap: space.sm },
  cell: { width: "20%", alignItems: "center", gap: 2 },
  ring: {
    width: OUTER,
    height: OUTER,
    borderRadius: radius.full,
    borderWidth: RING,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  ringSelected: { borderColor: colours.ink },
  swatch: { width: SWATCH, height: SWATCH, borderRadius: radius.full, overflow: "hidden" },
  taken: { opacity: 0.32 },
  note: { fontSize: 10, lineHeight: 12, textAlign: "center", minHeight: 12 },
  hint: { backgroundColor: colours.neutral, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10 },
});
