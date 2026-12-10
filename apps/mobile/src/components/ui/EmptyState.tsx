import { StyleSheet, View } from "react-native";
import { colours, radius, space } from "@/theme";
import { AppText } from "./AppText";

export const EmptyState = ({
  title,
  message,
  action,
}: {
  title: string;
  message?: string;
  action?: React.ReactNode;
}) => (
  <View style={styles.box}>
    <AppText variant="heading">{title}</AppText>
    {message ? (
      <AppText variant="body" tone="muted">
        {message}
      </AppText>
    ) : null}
    {action ? <View style={styles.action}>{action}</View> : null}
  </View>
);

const styles = StyleSheet.create({
  box: {
    gap: space.xs,
    padding: space.xl,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colours.border,
  },
  action: { marginTop: space.md },
});
