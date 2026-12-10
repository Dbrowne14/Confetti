import { StyleSheet, View } from "react-native";
import { ConfettiBrand } from "@/components/brand/ConfettiBrand";
import { AppText } from "@/components/ui/AppText";
import { space } from "@/theme";

// Top of the signed-out screens: wordmark, title, one line of help.
export const AuthHeader = ({ title, subtitle }: { title?: string; subtitle: string }) => (
  <View style={styles.wrapper}>
    <ConfettiBrand size={title ? "default" : "large"} />
    {title ? (
      <AppText variant="title" accessibilityRole="header" style={styles.title}>
        {title}
      </AppText>
    ) : null}
    <AppText tone="muted">{subtitle}</AppText>
  </View>
);

const styles = StyleSheet.create({
  wrapper: { gap: space.sm, marginTop: space.xxl, marginBottom: space.sm },
  title: { marginTop: space.md },
});
