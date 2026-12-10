import { Children, Fragment } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { ChevronRightIcon } from "@/components/icons/Icons";
import { colours, MIN_TOUCH, radius, space } from "@/theme";
import { AppText } from "./AppText";

// Grouped rows, as the web Account screen's settings groups.
export const SettingsGroup = ({
  label,
  footnote,
  children,
}: {
  label: string;
  footnote?: string;
  children: React.ReactNode;
}) => (
  <View style={styles.group}>
    <AppText variant="label" tone="muted" accessibilityRole="header">
      {label}
    </AppText>
    <View style={styles.card}>
      {Children.toArray(children).map((child, index) => (
        <Fragment key={index}>
          {index > 0 ? <View style={styles.divider} /> : null}
          {child}
        </Fragment>
      ))}
    </View>
    {footnote ? (
      <AppText variant="small" tone="muted">
        {footnote}
      </AppText>
    ) : null}
  </View>
);

export const SettingsRow = ({
  label,
  value,
  accessory,
  onPress,
}: {
  label: string;
  value?: string;
  accessory?: React.ReactNode;
  onPress?: () => void;
}) => {
  const content = (
    <>
      <AppText variant="bodyStrong" style={styles.label}>
        {label}
      </AppText>
      <View style={styles.valueRow}>
        {value ? (
          <AppText tone="muted" numberOfLines={1} style={styles.value}>
            {value}
          </AppText>
        ) : null}
        {accessory}
        {onPress ? <ChevronRightIcon colour={colours.muted} /> : null}
      </View>
    </>
  );
  if (!onPress) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  group: { gap: space.sm },
  card: {
    backgroundColor: colours.group,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colours.border,
    overflow: "hidden",
  },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colours.border, marginLeft: space.lg },
  row: {
    minHeight: MIN_TOUCH + 8,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
  pressed: { backgroundColor: colours.active },
  label: { flexShrink: 0 },
  valueRow: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: space.sm },
  value: { flexShrink: 1, textAlign: "right" },
});
