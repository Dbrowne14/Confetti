import { StyleSheet, View } from "react-native";
import { space } from "@/theme";
import { AppText } from "./AppText";

// A labelled group of form controls, as the web's FormSection.
export const FormSection = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <View style={styles.section}>
    <AppText variant="label" tone="muted" accessibilityRole="header">
      {label}
    </AppText>
    {children}
  </View>
);

const styles = StyleSheet.create({
  section: { gap: space.sm },
});
