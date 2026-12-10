import { useEffect, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { pluralise } from "@confetti/core/account";
import { useAuth } from "@/auth/AuthProvider";
import { requestAccountDeletion } from "@/auth/deleteAccount";
import { Banner } from "@/components/auth/Banner";
import { PasswordField } from "@/components/auth/PasswordField";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Screen } from "@/components/ui/Screen";
import { supabase } from "@/lib/supabase";
import { unregisterThisDevice } from "@/notifications/push";
import { space } from "@/theme";

export default function DeleteAccountScreen() {
  const { session, setNotice } = useAuth();
  const [counts, setCounts] = useState<{ people: number; circles: number } | null>(null);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // What will be lost, as the web shows before deleting.
  useEffect(() => {
    const userId = session?.user.id;
    if (!userId) return;
    Promise.all([
      supabase.from("people").select("id", { count: "exact", head: true }).eq("user_id", userId),
      supabase.from("circles").select("id", { count: "exact", head: true }).eq("user_id", userId),
    ]).then(([people, circles]) =>
      setCounts({ people: people.count ?? 0, circles: circles.count ?? 0 }),
    );
  }, [session?.user.id]);

  const remove = async () => {
    setBusy(true);
    const result = await requestAccountDeletion(password);
    if (!result.ok) {
      setBusy(false);
      if (result.field === "password") setPasswordError(result.error);
      else setFormError(result.error);
      return;
    }
    // The account and every session are gone on the server; clear this
    // device and return to Log in with a confirmation.
    setNotice("Your account and all its data have been deleted.");
    // The device row went with the account; forget the saved token too.
    await unregisterThisDevice().catch(() => undefined);
    await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
  };

  const confirm = () => {
    setPasswordError(null);
    setFormError(null);
    if (password === "") {
      setPasswordError("Enter your password.");
      return;
    }
    Alert.alert("Delete your account?", "This can’t be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: remove },
    ]);
  };

  return (
    <Screen variant="stack" keyboard>
      <Card style={styles.card}>
        <AppText variant="bodyStrong">This permanently deletes:</AppText>
        <AppText tone="muted">
          • {counts ? pluralise(counts.people, "birthday", "birthdays") : "Your birthdays"} and their gift notes
        </AppText>
        <AppText tone="muted">
          • {counts ? pluralise(counts.circles, "circle", "circles") : "Your circles"}
        </AppText>
        <AppText tone="muted">• All reminders and settings</AppText>
        <AppText variant="bodyStrong">This can’t be undone.</AppText>
      </Card>
      {formError ? <Banner tone="error" message={formError} /> : null}
      <View style={styles.field}>
        <PasswordField
          purpose="current"
          label="Enter your password to confirm"
          showLabel
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            setPasswordError(null);
          }}
          error={passwordError}
          returnKeyType="done"
          onSubmitEditing={confirm}
        />
      </View>
      <Button label="Delete account" variant="danger" onPress={confirm} loading={busy} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.xs, padding: space.lg },
  field: { gap: space.xs },
});
