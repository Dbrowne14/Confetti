import { Stack } from "expo-router";
import { colours, fontFamily } from "@/theme";

// Signed-out screens. Log in is the starting point; the others push on top
// with a native back button and swipe.
export const unstable_settings = { initialRouteName: "login" };

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        title: "",
        contentStyle: { backgroundColor: colours.bg },
        headerStyle: { backgroundColor: colours.bg },
        headerTintColor: colours.ink,
        headerTitleStyle: { fontFamily: fontFamily.semibold },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: "minimal",
      }}
    >
      <Stack.Screen name="login" options={{ headerShown: false }} />
    </Stack>
  );
}
