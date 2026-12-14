import { StyleSheet, View } from "react-native";
import { CircleForm } from "@/components/circles/CircleForm";
import { ModalHeader } from "@/components/navigation/ModalHeader";
import { AppText } from "@/components/ui/AppText";
import { Screen } from "@/components/ui/Screen";
import { space } from "@/theme";

// New circle, step 1 of 2: name and colour. Step 2 is the "Add people" list
// (circle/pick), which replaces this sheet once the circle is created.
export default function NewCircleScreen() {
  return (
    <Screen variant="modal" keyboard>
      <ModalHeader title="New circle" />
      <View style={styles.heading}>
        <AppText variant="label" tone="muted">
          Step 1 of 2
        </AppText>
        <AppText variant="title" accessibilityRole="header">
          Name and colour
        </AppText>
      </View>
      <CircleForm />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: space.xs },
});
