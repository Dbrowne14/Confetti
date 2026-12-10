import { useState } from "react";
import { router } from "expo-router";
import { validateName } from "@confetti/core/validation/auth";
import { useAuth } from "@/auth/AuthProvider";
import { SESSION_ENDED } from "@/auth/authErrors";
import { Banner } from "@/components/auth/Banner";
import { Button } from "@/components/ui/Button";
import { Screen } from "@/components/ui/Screen";
import { TextField } from "@/components/ui/TextField";
import { supabase } from "@/lib/supabase";

export default function NameScreen() {
  const { session, profile, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.displayName ?? "");
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const trimmed = name.trim();
    const nameError = validateName(trimmed);
    setError(nameError);
    setFormError(null);
    if (nameError) return;
    if (!session) {
      setFormError(SESSION_ENDED);
      return;
    }
    setBusy(true);
    // Keyed by the session's user ID; RLS limits the row to its owner.
    const { error: saveError } = await supabase
      .from("profiles")
      .upsert({ id: session.user.id, display_name: trimmed }, { onConflict: "id" });
    if (saveError) {
      setBusy(false);
      setFormError("We couldn’t save that just now. Please try again.");
      return;
    }
    await refreshProfile();
    router.back();
  };

  return (
    <Screen variant="stack" keyboard>
      {formError ? <Banner tone="error" message={formError} /> : null}
      <TextField
        label="Your name"
        showLabel
        value={name}
        onChangeText={(text) => {
          setName(text);
          setError(null);
        }}
        error={error}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="done"
        onSubmitEditing={save}
        autoFocus
      />
      <Button label="Save" onPress={save} loading={busy} />
    </Screen>
  );
}
