import { Pressable, StyleSheet, View } from "react-native";
import { CIRCLE_PALETTE } from "@confetti/core/palette";
import { colours, MIN_TOUCH, radius, space } from "@/theme";

// The five circle colours, one 44pt swatch each, as a radio group.
export const PalettePicker = ({
  value,
  onChange,
  disabled = false,
}: {
  value: string;
  onChange: (colour: string) => void;
  disabled?: boolean;
}) => (
  <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Circle colour">
    {CIRCLE_PALETTE.map((entry) => {
      const isSelected = value === entry.colour;
      return (
        <Pressable
          key={entry.colour}
          accessibilityRole="radio"
          accessibilityLabel={entry.name}
          accessibilityState={{ checked: isSelected, disabled }}
          disabled={disabled}
          onPress={() => onChange(entry.colour)}
          style={[styles.ring, isSelected && styles.ringSelected]}
        >
          <View style={[styles.swatch, { backgroundColor: entry.colour }]} />
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: space.md },
  ring: {
    width: MIN_TOUCH + 4,
    height: MIN_TOUCH + 4,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  ringSelected: { borderColor: colours.ink },
  swatch: { width: 36, height: 36, borderRadius: radius.full },
});
