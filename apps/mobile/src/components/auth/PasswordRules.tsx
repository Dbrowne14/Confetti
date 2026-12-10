import { StyleSheet, View } from "react-native";
import { getPasswordRules } from "@confetti/core/validation/auth";
import { AppText } from "@/components/ui/AppText";
import { colours, radius, space } from "@/theme";

// Live checklist under a new-password field, using the shared rules.
export const PasswordRules = ({
  password,
  currentPassword,
}: {
  password: string;
  currentPassword?: string;
}) => (
  <View style={styles.list}>
    {getPasswordRules(password, currentPassword).map((rule) => (
      <View
        key={rule.id}
        style={styles.row}
        accessible
        accessibilityLabel={`${rule.label}: ${rule.met ? "done" : "not yet"}`}
      >
        <View style={[styles.dot, rule.met && styles.met]} />
        <AppText variant="small" tone={rule.met ? "ink" : "muted"}>
          {rule.label}
        </AppText>
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  list: { gap: space.xs },
  row: { flexDirection: "row", alignItems: "center", gap: space.sm },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colours.muted,
  },
  met: { backgroundColor: colours.success, borderColor: colours.success },
});
