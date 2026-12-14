import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  formatAddPeopleButton,
  formatAddPeopleDetail,
  formatMovesFrom,
  formatPeopleAdded,
  getAddPeopleSections,
  getMoveSummary,
  type AddPeopleRow,
} from "@confetti/core/addPeople";
import { getFullName } from "@confetti/core/search";
import { Banner } from "@/components/auth/Banner";
import { BirthdayBadge } from "@/components/birthday/BirthdayRow";
import { CheckIcon } from "@/components/icons/Icons";
import { ModalHeader } from "@/components/navigation/ModalHeader";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { SearchField } from "@/components/ui/SearchField";
import { useToast } from "@/components/ui/Toast";
import { useData } from "@/data/DataProvider";
import { colours, fontFamily, PAGE_PADDING, space } from "@/theme";

const SURFACE_CLEAR = "rgba(251,247,240,0)";

// "Add to Uni": everyone already in Confetti, to tick and add to this circle
// (Uncategorised first, then other circles, then those already in it). People
// from another circle move, and the list says so first. Also step 2 of
// creating a circle (`step=new`), with "Skip for now"; either way the new
// circle's screen opens after.
export default function PickPeopleScreen() {
  const { id, step } = useLocalSearchParams<{ id: string; step?: string }>();
  const { people, circles, today, movePeopleToCircle } = useData();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  // iOS sheets sit below the status bar; Android shows modals full screen.
  const top = Platform.OS === "android" ? insets.top : 0;
  const [query, setQuery] = useState("");
  const [ticked, setTicked] = useState<Set<number>>(() => new Set());
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const circle = circles.find((c) => String(c.id) === id);
  const isNewCircle = step === "new";

  // Closes the sheet; after a new circle, opens its screen in the Circles tab.
  const finish = () => {
    router.back();
    if (isNewCircle && circle) router.push(`/circles/${circle.id}`);
  };

  if (!circle) {
    return (
      <View style={[styles.screen, { paddingTop: top }]}>
        <View style={styles.padded}>
          <ModalHeader title="Add people" />
          <AppText variant="body" tone="muted">
            This circle no longer exists.
          </AppText>
        </View>
      </View>
    );
  }

  const sections = getAddPeopleSections(people, circles, circle, query, today);
  // Ticks are kept by id, so a search can hide ticked people without
  // losing them.
  const allRows = getAddPeopleSections(people, circles, circle, "", today)
    .filter((section) => !section.alreadyIn)
    .flatMap((section) => section.rows);
  const tickedRows = allRows.filter((row) => ticked.has(row.birthday.person.id));
  const summary = getMoveSummary(tickedRows, circle);

  const toggle = (personId: number) => {
    setError(null);
    setTicked((current) => {
      const next = new Set(current);
      if (next.has(personId)) next.delete(personId);
      else next.add(personId);
      return next;
    });
  };

  const add = async () => {
    if (busy || tickedRows.length === 0) return;
    setBusy(true);
    const result = await movePeopleToCircle(
      tickedRows.map((row) => row.birthday.person.id),
      circle.id,
    );
    setBusy(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    finish();
    showToast(formatPeopleAdded(tickedRows.length, circle));
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { paddingTop: top }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.padded}>
        <ModalHeader title={`Add to ${circle.name}`} onCancel={finish} />
        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder="Search your birthdays"
          autoFocus={false}
        />
      </View>
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {error ? <Banner tone="error" message={error} /> : null}
        {sections.length === 0 ? (
          <AppText variant="body" tone="muted" style={styles.empty}>
            {query.trim()
              ? `No birthdays match “${query.trim()}”.`
              : "No birthdays yet. Add someone new instead."}
          </AppText>
        ) : null}
        {sections.map((section) => (
          <View key={section.key} style={styles.section}>
            <AppText variant="label" tone="muted" accessibilityRole="header">
              {section.label}
            </AppText>
            {section.rows.map((row) => (
              <PickRow
                key={row.birthday.person.id}
                row={row}
                alreadyIn={section.alreadyIn}
                checked={section.alreadyIn || ticked.has(row.birthday.person.id)}
                onToggle={() => toggle(row.birthday.person.id)}
              />
            ))}
          </View>
        ))}
      </ScrollView>
      {/* Stays at the bottom (above the keyboard); the list fades under it. */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + space.md }]}>
        <LinearGradient
          colors={[SURFACE_CLEAR, colours.surface]}
          style={styles.fade}
          pointerEvents="none"
        />
          {summary ? (
            <AppText style={styles.summary} accessibilityLiveRegion="polite">
              {summary}
            </AppText>
          ) : null}
          <Button
            label={formatAddPeopleButton(tickedRows.length)}
            onPress={add}
            disabled={tickedRows.length === 0}
            loading={busy}
          />
          {isNewCircle ? (
            <Pressable
              accessibilityRole="button"
              onPress={finish}
              style={({ pressed }) => [styles.skip, pressed && styles.pressed]}
            >
              <AppText variant="bodyStrong" tone="muted">
                Skip for now
              </AppText>
            </Pressable>
          ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

// One person: disc, name, "1 Jan · family" (and "Moves from family" once
// ticked), and a checkbox. The whole row toggles.
const PickRow = ({
  row,
  alreadyIn,
  checked,
  onToggle,
}: {
  row: AddPeopleRow;
  alreadyIn: boolean;
  checked: boolean;
  onToggle: () => void;
}) => {
  const name = getFullName(row.birthday.person);
  const detail = formatAddPeopleDetail(row);
  const moves = checked && !alreadyIn && row.circle ? formatMovesFrom(row.circle) : null;
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled: alreadyIn }}
      accessibilityLabel={[name, detail, moves].filter(Boolean).join(", ")}
      disabled={alreadyIn}
      onPress={onToggle}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <BirthdayBadge date={row.birthday.date} circle={row.circle} size={40} />
      <View style={styles.rowText}>
        <AppText style={styles.name} numberOfLines={1}>
          {name}
        </AppText>
        <AppText variant="small" tone="muted" numberOfLines={1}>
          {detail}
        </AppText>
        {moves ? <AppText style={styles.moves}>{moves}</AppText> : null}
      </View>
      <View
        style={[
          styles.box,
          checked && (alreadyIn ? styles.boxDisabled : styles.boxChecked),
        ]}
      >
        {checked ? (
          <CheckIcon size={14} strokeWidth={2.2} colour={alreadyIn ? colours.muted : colours.surface} />
        ) : null}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colours.surface },
  padded: { paddingHorizontal: PAGE_PADDING, gap: space.sm },
  list: { flex: 1 },
  listContent: {
    paddingHorizontal: PAGE_PADDING,
    paddingTop: space.md,
    paddingBottom: space.xxxl,
    gap: space.xl,
  },
  empty: { paddingTop: space.lg },
  section: { gap: space.xs },
  row: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingVertical: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: colours.line,
  },
  rowPressed: { opacity: 0.7 },
  rowText: { flex: 1, minWidth: 0, gap: 1 },
  name: { fontFamily: fontFamily.bold, fontSize: 15.5, lineHeight: 20, color: colours.ink },
  moves: { fontFamily: fontFamily.bold, fontSize: 12, lineHeight: 16, color: colours.danger },
  box: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: "rgba(59,36,25,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  boxChecked: { backgroundColor: colours.ink, borderColor: colours.ink },
  boxDisabled: { backgroundColor: colours.border, borderColor: colours.border },
  footer: {
    backgroundColor: colours.surface,
    paddingHorizontal: PAGE_PADDING,
    paddingTop: space.xs,
    gap: space.sm,
  },
  fade: { position: "absolute", left: 0, right: 0, top: -32, height: 32 },
  summary: {
    textAlign: "center",
    fontFamily: fontFamily.medium,
    fontSize: 13,
    lineHeight: 18,
    color: colours.ink,
  },
  skip: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  pressed: { opacity: 0.6 },
});
