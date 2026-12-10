import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { colours, space } from "@/theme";
import { useData } from "./DataProvider";

// Shows the first load's spinner or error in place of a screen's content.
// Later refreshes keep the current lists on screen.
export const DataState = ({ children }: { children: React.ReactNode }) => {
  const { status, refresh, refreshing } = useData();
  if (status === "loading") {
    return (
      <View style={styles.loading} accessibilityLabel="Loading birthdays">
        <ActivityIndicator color={colours.muted} />
      </View>
    );
  }
  if (status === "error") {
    return (
      <EmptyState
        title="Couldn’t load your birthdays"
        message="Check your internet connection and try again."
        action={<Button label="Try again" onPress={refresh} loading={refreshing} fullWidth={false} />}
      />
    );
  }
  return children;
};

const styles = StyleSheet.create({
  loading: { paddingVertical: space.xxxl, alignItems: "center" },
});
