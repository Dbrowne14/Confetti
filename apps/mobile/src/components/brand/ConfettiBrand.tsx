import { StyleSheet, View } from "react-native";
import { typography } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { LogoMark, logoSquareInset } from "./LogoMark";

const SIZES = { default: 30, large: 40 } as const;

// The Confetti wordmark: the logo mark and the serif name. The mark is drawn
// at the wordmark's size and aligned to its square, not its box: the
// square's bottom sits on the text baseline, so the square is about the
// height of the capital C and the confetti pieces rise above the letters.
export const ConfettiBrand = ({ size = "default" }: { size?: keyof typeof SIZES }) => {
  const fontSize = SIZES[size];
  return (
    <View style={styles.row} accessibilityRole="header" accessibilityLabel="Confetti">
      <View style={{ transform: [{ translateY: logoSquareInset(fontSize) }] }}>
        <LogoMark size={fontSize} />
      </View>
      <AppText
        style={[typography.brand, { fontSize, lineHeight: Math.round(fontSize * 1.2) }]}
        maxFontSizeMultiplier={1.2}
      >
        Confetti
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  // Baseline alignment puts the mark's bottom edge on the text baseline.
  row: { flexDirection: "row", alignItems: "baseline", gap: 4 },
});
