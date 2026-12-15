import { StyleSheet, View } from "react-native";
import { space } from "@/theme";
import { AppText } from "./AppText";

// A labelled group of form controls, as the web's FormSection. `action`
// sits at the right of the label row (e.g. "5 of 10 free").
export const FormSection = ({
  label,
  action,
  children,
}: {
  label: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <View style={styles.section}>
    <View style={styles.labelRow}>
      <AppText variant="label" tone="muted" accessibilityRole="header">
        {label}
      </AppText>
      {action}
    </View>
    {children}
  </View>
);

const styles = StyleSheet.create({
  section: { gap: space.sm },
  labelRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.md },
});
