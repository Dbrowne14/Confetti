import { Stack } from "expo-router";
import { colours, fontFamily } from "@/theme";

// Account is a page sheet with its own stack: settings push inside the sheet.
export default function AccountLayout() {
  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: colours.bg },
        headerStyle: { backgroundColor: colours.bg },
        headerTintColor: colours.ink,
        headerTitleStyle: { fontFamily: fontFamily.semibold },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: "minimal",
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="name" options={{ title: "Name" }} />
      <Stack.Screen name="birthday" options={{ title: "Your birthday" }} />
      <Stack.Screen name="time-zone" options={{ title: "Time zone" }} />
      <Stack.Screen name="password" options={{ title: "Change password" }} />
      <Stack.Screen name="delete" options={{ title: "Delete account" }} />
    </Stack>
  );
}
