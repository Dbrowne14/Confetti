import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { getDaysInMonth, monthNames } from "@confetti/core/dates";
import {
  formatShowAgeHint,
  OWN_BIRTHDAY_INTRO,
  parseOwnBirthdayInput,
  SHOW_AGE_LABEL,
  toOwnBirthdayColumns,
} from "@confetti/core/ownBirthday";
import { useAuth } from "@/auth/AuthProvider";
import { SESSION_ENDED } from "@/auth/authErrors";
import { Banner } from "@/components/auth/Banner";
import { LogoMark } from "@/components/brand/LogoMark";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { FormSection } from "@/components/ui/FormSection";
import { Screen } from "@/components/ui/Screen";
import { SwitchRow } from "@/components/ui/SwitchRow";
import { TextField } from "@/components/ui/TextField";
import { useData } from "@/data/DataProvider";
import { supabase } from "@/lib/supabase";
import { colours, radius, space } from "@/theme";

const days = Array.from({ length: 31 }, (_, index) => index + 1);
const SAVE_ERROR = "We couldn’t save that just now. Please try again.";

// Your own birthday (Phase 7.9): month chips, then day chips (days the
// month doesn't have are disabled; 29 February always allowed), an optional
// year and "Show my age". Only the user ever sees it.
export default function BirthdayScreen() {
  const { session, profile, refreshProfile } = useAuth();
  const { today } = useData();
  const current = profile?.ownBirthday ?? null;
  const [month, setMonth] = useState<number | null>(current?.month ?? null);
  const [day, setDay] = useState<number | null>(current?.day ?? null);
  const [year, setYear] = useState(current?.year ? String(current.year) : "");
  const [showAge, setShowAge] = useState(current?.showAge ?? true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"save" | "remove" | null>(null);
  const maxDay = month === null ? 31 : getDaysInMonth(month);
  const parsedYear = /^\d{4}$/.test(year) ? Number(year) : null;

  const pickMonth = (value: number) => {
    setMonth(value);
    setDay((d) => (d !== null && d > getDaysInMonth(value) ? null : d));
    setError(null);
  };

  const write = async (action: "save" | "remove") => {
    setError(null);
    if (!session) {
      setError(SESSION_ENDED);
      return;
    }
    let columns = toOwnBirthdayColumns(null);
    if (action === "save") {
      const parsed = parseOwnBirthdayInput({ month, day, year, showAge }, today);
      if (!parsed.ok) {
        setError(parsed.error);
        return;
      }
      columns = toOwnBirthdayColumns(parsed.data);
    }
    setBusy(action);
    // Keyed by the session's user ID; RLS limits the row to its owner, and
    // the database repeats the date checks.
    const { data, error: saveError } = await supabase
      .from("profiles")
      .update(columns)
      .eq("id", session.user.id)
      .select("id");
    if (saveError || data.length === 0) {
      setBusy(null);
      setError(SAVE_ERROR);
      return;
    }
    await refreshProfile();
    router.back();
  };

  return (
    <Screen variant="stack" keyboard>
      <View style={styles.intro}>
        <LogoMark size={28} />
        <AppText variant="small" tone="muted" style={styles.flex}>
          {OWN_BIRTHDAY_INTRO}
        </AppText>
      </View>
      {error ? <Banner tone="error" message={error} /> : null}

      <FormSection label="Month">
        <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="Month">
          {monthNames.map((name, index) => (
            <Chip
              key={name}
              label={name.slice(0, 3)}
              accessibilityLabel={name}
              selected={month === index + 1}
              onPress={() => pickMonth(index + 1)}
              width="25%"
            />
          ))}
        </View>
      </FormSection>

      <FormSection label="Day">
        <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="Day">
          {days.map((value) => (
            <Chip
              key={value}
              label={String(value)}
              selected={day === value}
              disabled={value > maxDay}
              onPress={() => {
                setDay(value);
                setError(null);
              }}
              width={`${100 / 7}%`}
            />
          ))}
        </View>
      </FormSection>

      <TextField
        label="Year (optional)"
        showLabel
        value={year}
        onChangeText={(text) => {
          setYear(text.replace(/\D/g, "").slice(0, 4));
          setError(null);
        }}
        keyboardType="number-pad"
        placeholder="e.g. 1992"
        maxLength={4}
        style={styles.year}
      />

      <View style={styles.switchCard}>
        <SwitchRow
          title={SHOW_AGE_LABEL}
          description={formatShowAgeHint({ month, day, year: parsedYear }, today)}
          value={showAge}
          onValueChange={setShowAge}
        />
      </View>

      <View style={styles.buttons}>
        {current ? (
          <View style={styles.flex}>
            <Button
              label="Remove"
              variant="danger"
              onPress={() => write("remove")}
              loading={busy === "remove"}
              disabled={busy !== null}
            />
          </View>
        ) : null}
        <View style={styles.flex}>
          <Button
            label="Save"
            onPress={() => write("save")}
            loading={busy === "save"}
            disabled={busy !== null || month === null || day === null}
          />
        </View>
      </View>
    </Screen>
  );
}

const Chip = ({
  label,
  accessibilityLabel,
  selected,
  disabled = false,
  onPress,
  width,
}: {
  label: string;
  accessibilityLabel?: string;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
  width: `${number}%`;
}) => (
  <View style={[styles.cell, { width }]}>
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.chipSelected,
        disabled && styles.chipDisabled,
        pressed && !selected && styles.chipPressed,
      ]}
    >
      <AppText variant="smallStrong" style={{ color: selected ? colours.surface : colours.ink }}>
        {label}
      </AppText>
    </Pressable>
  </View>
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  intro: { flexDirection: "row", alignItems: "flex-start", gap: space.md },
  grid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -3 },
  cell: { padding: 3 },
  chip: {
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colours.border,
    backgroundColor: colours.surface,
  },
  chipSelected: { backgroundColor: colours.ink, borderColor: colours.ink },
  chipDisabled: { opacity: 0.3 },
  chipPressed: { backgroundColor: colours.active },
  year: { width: 140 },
  switchCard: { backgroundColor: colours.group, borderRadius: radius.lg, overflow: "hidden" },
  buttons: { flexDirection: "row", gap: space.sm },
});
