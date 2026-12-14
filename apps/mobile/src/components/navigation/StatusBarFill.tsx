import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colours } from "@/theme";

const PAGE_CLEAR = "rgba(245,238,226,0)";
const FADE_HEIGHT = 16;

// A solid page-colour band behind the status bar with a short fade below it,
// so scrolling content passes under the time and icons instead of colliding
// with them. Sits above the scroll view and never takes touches.
export const StatusBarFill = () => {
  const { top } = useSafeAreaInsets();
  if (top === 0) return null;
  return (
    <View pointerEvents="none" style={styles.wrapper}>
      <View style={{ height: top, backgroundColor: colours.bg }} />
      <LinearGradient colors={[colours.bg, PAGE_CLEAR]} style={styles.fade} />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { position: "absolute", top: 0, left: 0, right: 0, zIndex: 10 },
  fade: { height: FADE_HEIGHT },
});
