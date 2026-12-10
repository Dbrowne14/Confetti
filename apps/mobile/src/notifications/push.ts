import { Platform } from "react-native";
import Constants, { ExecutionEnvironment } from "expo-constants";
import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import * as SecureStore from "expo-secure-store";
import { supabase } from "@/lib/supabase";

// Push reminders: the server worker sends them through Expo's push service
// to every phone registered in push_devices (docs/notifications.md). This
// file asks permission, registers this phone for the signed-in user, and
// removes it on log out.

const TOKEN_KEY = "confetti.pushToken";

// Expo Go can't receive push (SDK 53+); it needs the app's own build, which
// also carries the EAS project ID that push tokens are issued for.
const projectId: string | undefined =
  Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;

export type PushAvailability = "available" | "expo-go" | "not-configured";

export const getPushAvailability = (): PushAvailability =>
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient
    ? "expo-go"
    : projectId
      ? "available"
      : "not-configured";

export type PushPermission = "granted" | "denied" | "undetermined";

export const getPushPermission = async (): Promise<PushPermission> => {
  const { status } = await Notifications.getPermissionsAsync();
  return status;
};

// Asks only when the user turns push on, never at launch.
export const requestPushPermission = async (): Promise<PushPermission> => {
  const current = await Notifications.getPermissionsAsync();
  if (current.status === "granted" || !current.canAskAgain) return current.status;
  const { status } = await Notifications.requestPermissionsAsync();
  return status;
};

// Registers this phone for whoever is signed in (also refreshes it on each
// launch). Does nothing without permission or outside a real build.
export const registerThisDevice = async (): Promise<boolean> => {
  if (getPushAvailability() !== "available") return false;
  if ((await getPushPermission()) !== "granted") return false;
  try {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("reminders", {
        name: "Birthday reminders",
        importance: AndroidImportance.DEFAULT,
      });
    }
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
    const { error } = await supabase.rpc("register_push_device", {
      p_token: token,
      p_platform: Platform.OS === "ios" ? "ios" : "android",
    });
    if (error) throw error;
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    return true;
  } catch (error) {
    if (__DEV__) console.warn("push registration failed", error);
    return false;
  }
};

// Before signing out: this phone stops getting this account's reminders.
export const unregisterThisDevice = async () => {
  const token = await SecureStore.getItemAsync(TOKEN_KEY).catch(() => null);
  if (!token) return;
  await supabase.from("push_devices").delete().eq("token", token);
  await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => undefined);
};

// Show reminders that arrive while the app is open, too.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
