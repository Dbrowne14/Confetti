import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import {
  ALL_COLOURS_USED,
  CIRCLE_PALETTE,
  formatColourClash,
  getColourClashes,
  getPaletteColour,
} from "@confetti/core/palette";
import type { Circle } from "@confetti/core/types";
import { AppText } from "@/components/ui/AppText";
import { colours, MIN_TOUCH, radius, space } from "@/theme";

// In place of "New circle" when every colour is used: how to free one.
export const AllColoursUsed = () => (
  <View style={styles.allUsed} accessible accessibilityLabel={`${ALL_COLOURS_USED.title}. ${ALL_COLOURS_USED.body}`}>
    <View style={styles.dots}>
      {CIRCLE_PALETTE.map((entry) => (
        <View key={entry.key} style={[styles.miniDot, { backgroundColor: entry.colour }]} />
      ))}
    </View>
    <View style={styles.flex}>
      <AppText variant="smallStrong">{ALL_COLOURS_USED.title}</AppText>
      <AppText variant="small" tone="muted">
        {ALL_COLOURS_USED.body}
      </AppText>
    </View>
  </View>
);

// One card per circle left sharing a colour from before Phase 7.9. Nothing
// changes until the user picks; the button opens that circle's colours.
export const ColourClashes = ({ circles, freeColours }: { circles: Circle[]; freeColours: number }) => {
  const clashes = getColourClashes(circles);
  if (clashes.length === 0) return null;
  return (
    <View style={styles.list}>
      {clashes.map((clash) => {
        const copy = formatColourClash(clash, freeColours);
        const colour = getPaletteColour(clash.circle.colourKey).colour;
        return (
          <View key={clash.circle.id} style={styles.clash}>
            <View style={styles.titleRow}>
              <View style={styles.pair}>
                <View style={[styles.pairDot, { backgroundColor: colour }]} />
                <View style={[styles.pairDot, styles.pairSecond, { backgroundColor: colour }]} />
              </View>
              <AppText variant="smallStrong" accessibilityRole="header" style={styles.flex}>
                {copy.title}
              </AppText>
            </View>
            <AppText variant="small" tone="muted">
              {copy.body}
            </AppText>
            {copy.action ? (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  router.push({ pathname: "/circle/colour/[id]", params: { id: clash.circle.id } })
                }
                style={({ pressed }) => [styles.action, pressed && styles.pressed]}
              >
                <AppText variant="smallStrong">{copy.action}</AppText>
              </Pressable>
            ) : null}
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  allUsed: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colours.muted,
  },
  dots: { width: 38, flexDirection: "row", flexWrap: "wrap", gap: 2 },
  miniDot: { width: 6, height: 6, borderRadius: 3 },
  list: { gap: space.md },
  clash: {
    gap: space.sm,
    padding: space.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "rgba(245,134,107,0.4)",
    backgroundColor: colours.raised,
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: space.sm },
  pair: { flexDirection: "row" },
  pairDot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: colours.raised },
  pairSecond: { marginLeft: -4 },
  action: {
    alignSelf: "flex-start",
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    paddingHorizontal: space.lg,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colours.ink,
  },
  pressed: { backgroundColor: colours.active },
});
