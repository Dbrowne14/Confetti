import { Stack } from "expo-router";
import { colours } from "@/theme";

// The Circles tab has its own stack, so a circle's screen opens inside the
// tab and the tab bar stays visible with Circles selected.
export default function CirclesLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colours.bg } }} />
  );
}
