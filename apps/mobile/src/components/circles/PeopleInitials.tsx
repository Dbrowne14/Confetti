import { StyleSheet, View } from "react-native";
import { compareColours } from "@confetti/core/colour";
import { initialsRetrieval } from "@confetti/core/people";
import { onColourText } from "@confetti/core/tokens";
import type { Person } from "@confetti/core/types";
import { AppText } from "@/components/ui/AppText";
import { colours, radius } from "@/theme";

const SHOWN = 3;

// Overlapping initials for the first few people, then "+n".
export const PeopleInitials = ({ people, colour }: { people: Person[]; colour: string }) => {
  const text = onColourText[compareColours(colour)];
  const extra = people.length - SHOWN;
  return (
    <View style={styles.row} accessible={false} importantForAccessibility="no-hide-descendants">
      {people.slice(0, SHOWN).map((person, index) => (
        <View key={person.id} style={[styles.disc, { backgroundColor: colour, marginLeft: index ? -8 : 0 }]}>
          <AppText variant="caption" style={{ color: text }} maxFontSizeMultiplier={1}>
            {initialsRetrieval(person)}
          </AppText>
        </View>
      ))}
      {extra > 0 ? (
        <View style={[styles.disc, styles.more]}>
          <AppText variant="caption" tone="muted" maxFontSizeMultiplier={1}>
            +{extra}
          </AppText>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row" },
  disc: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colours.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  more: { marginLeft: -8, backgroundColor: colours.active },
});
