import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { getAccountInitials } from "@confetti/core/account";
import { formatOwnBirthdaySetting } from "@confetti/core/ownBirthday";
import { LogoMark } from "@/components/brand/LogoMark";
import { useOwnBirthday } from "@/data/OwnBirthdayProvider";
import { formatTimeZoneLabel } from "@confetti/core/timeZones";
import { useAuth } from "@/auth/AuthProvider";
import { SheetHeader } from "@/components/navigation/SheetHeader";
import { AppText } from "@/components/ui/AppText";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Screen } from "@/components/ui/Screen";
import { SettingsGroup, SettingsRow } from "@/components/ui/Settings";
import { supabase } from "@/lib/supabase";
import { unregisterThisDevice } from "@/notifications/push";
import { space } from "@/theme";

export default function AccountScreen() {
  const { session, profile } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const email = session?.user.email ?? "";
  const verified = Boolean(session?.user.email_confirmed_at);
  const name = profile?.displayName ?? null;
  const birthday = profile?.ownBirthday ?? null;
  const isBirthdayToday = useOwnBirthday().status?.isToday ?? false;

  const logOut = async () => {
    setLoggingOut(true);
    // Stop this phone getting this account's reminders, then sign out on
    // this device only, as on the web; the app returns to Log in.
    await unregisterThisDevice().catch(() => undefined);
    await supabase.auth.signOut({ scope: "local" });
  };

  return (
    <Screen variant="modal">
      <SheetHeader title="Account" />
      <View style={styles.identity}>
        <Avatar initials={getAccountInitials(name, email)} size={56} />
        <View style={styles.identityText}>
          <AppText variant="heading" numberOfLines={1}>
            {name ?? "Add your name"}
          </AppText>
          <AppText variant="small" tone="muted" numberOfLines={1}>
            {email}
          </AppText>
        </View>
      </View>

      <SettingsGroup label="Profile">
        <SettingsRow label="Name" value={name ?? "Not set"} onPress={() => router.push("/account/name")} />
        <SettingsRow
          label="Birthday"
          value={birthday ? formatOwnBirthdaySetting(birthday) : undefined}
          accessory={
            birthday ? (
              <LogoMark size={16} withPieces={isBirthdayToday} />
            ) : (
              <View style={styles.addYours}>
                <LogoMark size={16} />
                <AppText variant="bodyStrong">Add yours</AppText>
              </View>
            )
          }
          onPress={() => router.push("/account/birthday")}
        />
        <SettingsRow label="Email" value={verified ? `${email} · Verified` : `${email} · Not verified`} />
      </SettingsGroup>

      <SettingsGroup
        label="Time zone"
        footnote="Reminders are sent at your chosen time in this time zone."
      >
        <SettingsRow
          label="Time zone"
          value={profile ? formatTimeZoneLabel(profile.timeZone, new Date()) : ""}
          onPress={() => router.push("/account/time-zone")}
        />
      </SettingsGroup>

      <SettingsGroup label="Security">
        <SettingsRow label="Change password" onPress={() => router.push("/account/password")} />
      </SettingsGroup>

      <Button label="Log out" variant="secondary" onPress={logOut} loading={loggingOut} />
      <Button label="Delete account" variant="danger" onPress={() => router.push("/account/delete")} />

      {__DEV__ ? (
        <SettingsGroup label="Development">
          <SettingsRow label="Design preview" onPress={() => router.push("/design")} />
        </SettingsGroup>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: "row", alignItems: "center", gap: space.md },
  identityText: { flex: 1, minWidth: 0 },
  addYours: { flexDirection: "row", alignItems: "center", gap: 6 },
});
