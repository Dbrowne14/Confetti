import { StyleSheet, Switch, View } from "react-native";
import { colours, MIN_TOUCH, space } from "@/theme";
import { AppText } from "./AppText";

// A titled on/off row for a SettingsGroup, as the web's reminder switches.
export const SwitchRow = ({
  title,
  description,
  value,
  onValueChange,
  disabled = false,
}: {
  title: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}) => (
  <View style={styles.row}>
    <View style={styles.text}>
      <AppText variant="bodyStrong">{title}</AppText>
      {description ? (
        <AppText variant="small" tone="muted">
          {description}
        </AppText>
      ) : null}
    </View>
    <Switch
      accessibilityLabel={title}
      accessibilityHint={description}
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      trackColor={{ true: colours.coral, false: colours.border }}
      ios_backgroundColor={colours.border}
    />
  </View>
);

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_TOUCH + 8,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  text: { flex: 1, gap: 2 },
});
