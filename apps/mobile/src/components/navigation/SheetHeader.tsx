import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { CloseIcon } from "@/components/icons/Icons";
import { AppText } from "@/components/ui/AppText";
import { IconButton } from "@/components/ui/IconButton";
import { space } from "@/theme";

// Title row for sheets and modals, with a close button (as the web's day
// sheet). Swiping the sheet down also closes it.
export const SheetHeader = ({ title, subtitle }: { title: string; subtitle?: string }) => (
  <View style={styles.row}>
    <View style={styles.text}>
      <AppText variant="title" accessibilityRole="header">
        {title}
      </AppText>
      {subtitle ? (
        <AppText variant="small" tone="muted">
          {subtitle}
        </AppText>
      ) : null}
    </View>
    <IconButton accessibilityLabel="Close" onPress={() => router.back()}>
      <CloseIcon size={14} />
    </IconButton>
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start", gap: space.md },
  text: { flex: 1, gap: 2 },
});
