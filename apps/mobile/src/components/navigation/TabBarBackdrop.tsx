import { Platform, StyleSheet, type ViewProps } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import MaskedViewClass from "@react-native-masked-view/masked-view";
import { colours } from "@/theme";
import { TAB_BAR_BACKDROP_HEIGHT } from "./layout";

// The package's class typings don't fit React 19's JSX types; its props are
// a View's plus the mask.
const MaskedView = MaskedViewClass as unknown as React.ComponentType<
  ViewProps & { maskElement: React.ReactElement }
>;

const PAGE_CLEAR = "rgba(245,238,226,0)";
const PAGE_75 = "rgba(245,238,226,0.75)";

// The strip behind the tab bar: content blurs as it slides under the bar.
// A gradient mask fades the blur in (clear at the top, full from 55% down),
// and a page-colour wash keeps it warm rather than grey.
//
// Android blurs only with a BlurTargetView wrapped around the content
// behind, which the tab bar can't reach across screens; there the strip is
// the cream wash alone, which still fades content out under the bar.
export const TabBarBackdrop = () => (
  <MaskedView
    pointerEvents="none"
    style={styles.strip}
    maskElement={
      <LinearGradient
        colors={["transparent", colours.ink]}
        locations={[0, 0.55]}
        style={StyleSheet.absoluteFill}
      />
    }
  >
    {Platform.OS === "ios" ? (
      <BlurView intensity={14} tint="light" style={StyleSheet.absoluteFill} />
    ) : null}
    <LinearGradient colors={[PAGE_CLEAR, PAGE_75]} style={StyleSheet.absoluteFill} />
  </MaskedView>
);

const styles = StyleSheet.create({
  strip: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: TAB_BAR_BACKDROP_HEIGHT,
  },
});
