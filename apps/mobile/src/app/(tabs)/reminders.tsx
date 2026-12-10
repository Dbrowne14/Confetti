import { useCallback, useState } from "react";
import { Linking, StyleSheet, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import {
  formatDeliveryTime,
  REMINDER_KINDS,
  REMINDER_LABELS,
  type ReminderSettings,
} from "@confetti/core/reminders";
import { useAuth } from "@/auth/AuthProvider";
import { Banner } from "@/components/auth/Banner";
import { TextLink } from "@/components/auth/TextLink";
import { TabHeader } from "@/components/navigation/TabHeader";
import { AppText } from "@/components/ui/AppText";
import { Screen } from "@/components/ui/Screen";
import { SettingsGroup, SettingsRow } from "@/components/ui/Settings";
import { SwitchRow } from "@/components/ui/SwitchRow";
import { useData } from "@/data/DataProvider";
import { DataState } from "@/data/DataState";
import { usePullToRefresh } from "@/data/usePullToRefresh";
import {
  getPushAvailability,
  getPushPermission,
  registerThisDevice,
  requestPushPermission,
  type PushPermission,
} from "@/notifications/push";
import { space } from "@/theme";

// The same settings as the web Reminders page; saved at once and shared by
// every device. Reminders are sent by the server (docs/notifications.md).
export default function RemindersScreen() {
  const { session, profile } = useAuth();
  const { reminderSettings: settings, saveReminderSettings } = useData();
  const [error, setError] = useState<string | null>(null);
  // Shown straight away while saving; cleared when the save finishes.
  const [pending, setPending] = useState<ReminderSettings | null>(null);
  const [permission, setPermission] = useState<PushPermission | null>(null);
  const availability = getPushAvailability();
  const shown = pending ?? settings;

  // Re-check when returning from the phone's Settings app.
  useFocusEffect(
    useCallback(() => {
      if (availability === "available") getPushPermission().then(setPermission);
    }, [availability]),
  );

  const update = async (next: ReminderSettings) => {
    setPending(next);
    setError(null);
    const result = await saveReminderSettings(next);
    setPending(null);
    if (!result.success) setError(result.error);
  };

  const togglePush = async (enabled: boolean) => {
    await update({ ...shown, pushEnabled: enabled });
    if (!enabled || availability !== "available") return;
    const status = await requestPushPermission();
    setPermission(status);
    if (status === "granted") await registerThisDevice();
  };

  return (
    <Screen refreshControl={usePullToRefresh()}>
      <TabHeader title="Reminders" />
      <DataState>
        {error ? <Banner tone="error" message={error} /> : null}

        <SettingsGroup
          label="Default schedule"
          footnote="Applied to everyone. You can change it per person on their profile."
        >
          {REMINDER_KINDS.map((kind) => (
            <SwitchRow
              key={kind}
              title={REMINDER_LABELS[kind].title}
              description={REMINDER_LABELS[kind].description}
              value={shown.schedule[kind]}
              onValueChange={(value) => update({ ...shown, schedule: { ...shown.schedule, [kind]: value } })}
            />
          ))}
        </SettingsGroup>

        <SettingsGroup
          label="Delivery time"
          footnote={`In your time zone (${profile?.timeZone ?? "UTC"}), set on your Account.`}
        >
          <SettingsRow
            label="Remind me at"
            value={formatDeliveryTime(shown.deliveryMinutes)}
            onPress={() => router.push("/reminder-time")}
          />
        </SettingsGroup>

        <SettingsGroup label="Channels">
          <SwitchRow
            title="Push notification"
            description="On phones signed in to Confetti"
            value={shown.pushEnabled}
            onValueChange={togglePush}
          />
          <SwitchRow
            title="Email"
            description={`A summary to ${session?.user.email ?? "your email"}`}
            value={shown.emailEnabled}
            onValueChange={(value) => update({ ...shown, emailEnabled: value })}
          />
        </SettingsGroup>

        {shown.pushEnabled ? <PushNote availability={availability} permission={permission} /> : null}
      </DataState>
    </Screen>
  );
}

// Why this phone may not get push, and what to do about it.
const PushNote = ({
  availability,
  permission,
}: {
  availability: ReturnType<typeof getPushAvailability>;
  permission: PushPermission | null;
}) => {
  if (availability === "expo-go") {
    return (
      <AppText variant="small" tone="muted">
        This phone can’t receive push reminders in Expo Go. They’ll arrive once the Confetti app
        is installed; until then, turn on Email.
      </AppText>
    );
  }
  if (availability === "not-configured") {
    return (
      <AppText variant="small" tone="muted">
        Push reminders aren’t set up in this build yet.
      </AppText>
    );
  }
  if (permission === "denied") {
    return (
      <View style={styles.note}>
        <AppText variant="small" tone="muted">
          Notifications are turned off for Confetti on this phone.
        </AppText>
        <TextLink label="Open Settings" onPress={() => Linking.openSettings()} />
      </View>
    );
  }
  return null;
};

const styles = StyleSheet.create({
  note: { gap: space.xs, alignItems: "flex-start" },
});
