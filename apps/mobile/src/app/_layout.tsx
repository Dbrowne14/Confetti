import { useEffect } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { Stack, type ErrorBoundaryProps } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
// Per-weight imports: the package roots would bundle every weight and italic.
import { Fraunces_600SemiBold } from "@expo-google-fonts/fraunces/600SemiBold";
import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular";
import { Geist_500Medium } from "@expo-google-fonts/geist/500Medium";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { Geist_700Bold } from "@expo-google-fonts/geist/700Bold";
import { Geist_800ExtraBold } from "@expo-google-fonts/geist/800ExtraBold";
import { AuthProvider, useAuth } from "@/auth/AuthProvider";
import { DataProvider } from "@/data/DataProvider";
import { OwnBirthdayProvider } from "@/data/OwnBirthdayProvider";
import { PushSetup } from "@/notifications/PushSetup";
import { AppText } from "@/components/ui/AppText";
import { ToastProvider } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { colours, fontFamily, PAGE_PADDING, space } from "@/theme";

// Keep the splash screen up until the brand fonts are ready, so text never
// flashes in the system font.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Fraunces_600SemiBold,
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
    Geist_700Bold,
    Geist_800ExtraBold,
  });
  const fontsReady = fontsLoaded || fontError !== null;

  return (
    <AuthProvider>
      <DataProvider>
        <OwnBirthdayProvider>
        <ToastProvider>
          <StatusBar style="dark" />
          <RootStack fontsReady={fontsReady} />
          <PushSetup />
        </ToastProvider>
        </OwnBirthdayProvider>
      </DataProvider>
    </AuthProvider>
  );
}

// Which screens exist depends on the session (Stack.Protected): signed-out
// users only reach the (auth) screens, signed-in users the app, and a user
// mid password reset only the reset screen.
function RootStack({ fontsReady }: { fontsReady: boolean }) {
  const { ready: authReady, session, recovery } = useAuth();
  const ready = fontsReady && authReady;
  const signedIn = session !== null;

  // Keep the splash screen up until fonts and the saved session are loaded.
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colours.bg },
          // Native header for pushed screens: back swipe, minimal back button.
          headerStyle: { backgroundColor: colours.bg },
          headerTintColor: colours.ink,
          headerTitleStyle: { fontFamily: fontFamily.semibold, color: colours.ink },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: "minimal",
        }}
      >
        <Stack.Protected guard={!signedIn} redirectTo="(tabs)">
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && recovery} redirectTo={signedIn ? "(tabs)" : "(auth)"}>
          <Stack.Screen name="reset-password" options={{ headerShown: false, gestureEnabled: false }} />
        </Stack.Protected>
        <Stack.Protected
          guard={signedIn && !recovery}
          redirectTo={signedIn ? "reset-password" : "(auth)"}
        >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        {/* Full forms: a native page sheet on iOS (swipe down to close). */}
        <Stack.Screen name="add-birthday" options={{ presentation: "modal", headerShown: false }} />
        <Stack.Screen name="edit-birthday/[id]" options={{ presentation: "modal", headerShown: false }} />
        <Stack.Screen name="circle/new" options={{ presentation: "modal", headerShown: false }} />
        <Stack.Screen name="circle/colour/[id]" options={{ presentation: "modal", headerShown: false }} />
        <Stack.Screen name="circle/rename/[id]" options={{ presentation: "modal", headerShown: false }} />
        <Stack.Screen name="circle/pick/[id]" options={{ presentation: "modal", headerShown: false }} />
        {/* "Add people": a short sheet with the two ways to add. */}
        <Stack.Screen
          name="circle/add-people/[id]"
          options={{
            presentation: "formSheet",
            headerShown: false,
            sheetAllowedDetents: "fitToContents",
            sheetGrabberVisible: true,
            sheetCornerRadius: 32,
            contentStyle: { backgroundColor: colours.surface },
          }}
        />
        <Stack.Screen name="reminder-time" options={{ presentation: "modal", headerShown: false }} />
        <Stack.Screen name="account" options={{ presentation: "modal", headerShown: false }} />
        {/* Quick look at one day: a half-height native sheet that can expand. */}
        <Stack.Screen
          name="day/[date]"
          options={{
            presentation: "formSheet",
            headerShown: false,
            sheetAllowedDetents: [0.5, 1],
            sheetGrabberVisible: true,
            sheetCornerRadius: 24,
            contentStyle: { backgroundColor: colours.surface },
          }}
        />
        <Stack.Screen name="person/[id]" options={{ title: "" }} />
        <Stack.Screen name="uncategorised" options={{ title: "Uncategorised" }} />
        <Stack.Screen name="design" options={{ title: "Design preview" }} />
        </Stack.Protected>
        {/* An email link that opened the app: reachable signed in or out. */}
        <Stack.Screen name="auth/open" options={{ headerShown: false, gestureEnabled: false }} />
      </Stack>
  );
}

// Shown instead of a screen that crashed while rendering.
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={styles.error}>
      <AppText variant="title">Something went wrong</AppText>
      <AppText tone="muted">
        {__DEV__ ? error.message : "Please try again. If it keeps happening, restart the app."}
      </AppText>
      <Button label="Try again" onPress={retry} />
    </View>
  );
}

const styles = StyleSheet.create({
  error: {
    flex: 1,
    justifyContent: "center",
    gap: space.lg,
    padding: PAGE_PADDING,
    backgroundColor: colours.bg,
    paddingTop: Platform.OS === "ios" ? 0 : space.xxl,
  },
});
