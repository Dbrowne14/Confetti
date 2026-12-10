import { useEffect } from "react";
import { router } from "expo-router";
import * as Notifications from "expo-notifications";
import { useAuth } from "@/auth/AuthProvider";
import { registerThisDevice } from "./push";

// Mounted once in the root layout. While signed in: keeps this phone
// registered (if push is allowed), and opens the profile or Upcoming when a
// reminder is tapped.
export const PushSetup = () => {
  const { session, recovery } = useAuth();
  const userId = session?.user.id;
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (userId && !recovery) registerThisDevice();
  }, [userId, recovery]);

  useEffect(() => {
    if (!userId || recovery || !response) return;
    const data = response.notification.request.content.data;
    if (typeof data?.personId === "number") router.push(`/person/${data.personId}`);
    else if (data?.screen === "upcoming") router.navigate("/upcoming");
    Notifications.clearLastNotificationResponse();
  }, [response, userId, recovery]);

  return null;
};
