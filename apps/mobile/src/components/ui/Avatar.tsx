import { StyleSheet, View } from "react-native";
import { colours, fontFamily, radius } from "@/theme";
import { AppText } from "./AppText";

// The signed-in user's initials, as the web's account avatar.
export const Avatar = ({ initials, size = 36 }: { initials: string; size?: number }) => (
  <View style={[styles.circle, { width: size, height: size }]} accessible={false}>
    <AppText style={[styles.text, { fontSize: size * 0.38 }]} maxFontSizeMultiplier={1.2}>
      {initials}
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  circle: {
    borderRadius: radius.full,
    backgroundColor: colours.active,
    borderWidth: 1,
    borderColor: colours.border,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { fontFamily: fontFamily.semibold, color: colours.ink },
});
