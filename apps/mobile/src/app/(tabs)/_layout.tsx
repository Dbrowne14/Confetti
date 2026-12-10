import { Tabs } from "expo-router/js-tabs";
import { FloatingTabBar } from "@/components/navigation/FloatingTabBar";
import { colours } from "@/theme";

// The four main destinations. Each screen draws its own header; the tab bar
// is the floating Confetti pill. Tab titles must match MainDestination.
export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colours.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Calendar" }} />
      <Tabs.Screen name="upcoming" options={{ title: "Upcoming" }} />
      <Tabs.Screen name="circles" options={{ title: "Circles" }} />
      <Tabs.Screen name="reminders" options={{ title: "Reminders" }} />
    </Tabs>
  );
}
