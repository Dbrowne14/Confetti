import { useMemo, useState } from "react";
import { Pressable, SectionList, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import {
  formatTimeZoneLabel,
  getDeviceTimeZone,
  getTimeZoneGroups,
  isValidTimeZone,
} from "@confetti/core/timeZones";
import { useAuth } from "@/auth/AuthProvider";
import { Banner } from "@/components/auth/Banner";
import { AppText } from "@/components/ui/AppText";
import { TextField } from "@/components/ui/TextField";
import { supabase } from "@/lib/supabase";
import { colours, MIN_TOUCH, PAGE_PADDING, space } from "@/theme";

type Zone = { value: string; label: string };

export default function TimeZoneScreen() {
  const { session, profile, refreshProfile } = useAuth();
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const current = profile?.timeZone ?? "UTC";
  const device = getDeviceTimeZone();

  // Built once: every zone, grouped by region, with its current GMT offset.
  const groups = useMemo(() => getTimeZoneGroups(new Date(), [current, device]), [current, device]);
  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return groups
      .map((group) => ({
        title: group.region,
        data: q
          ? group.zones.filter(
              (zone) => zone.label.toLowerCase().includes(q) || zone.value.toLowerCase().includes(q),
            )
          : group.zones,
      }))
      .filter((section) => section.data.length > 0);
  }, [groups, query]);

  const choose = async (zone: string) => {
    if (!session || !isValidTimeZone(zone)) return;
    setSaving(zone);
    setError(null);
    const { error: saveError } = await supabase
      .from("profiles")
      .upsert({ id: session.user.id, time_zone: zone }, { onConflict: "id" });
    if (saveError) {
      setSaving(null);
      setError("We couldn’t save that just now. Please try again.");
      return;
    }
    await refreshProfile();
    router.back();
  };

  const row = (zone: Zone, note?: string) => {
    const selected = zone.value === current;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected, busy: saving === zone.value }}
        onPress={() => choose(zone.value)}
        disabled={saving !== null}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <View style={styles.rowText}>
          <AppText variant={selected ? "bodyStrong" : "body"}>{zone.label}</AppText>
          {note ? (
            <AppText variant="small" tone="muted">
              {note}
            </AppText>
          ) : null}
        </View>
        {selected ? <AppText variant="smallStrong">Current</AppText> : null}
      </Pressable>
    );
  };

  const header = (
    <View style={styles.header}>
      {error ? (
        <View style={styles.padded}>
          <Banner tone="error" message={error} />
        </View>
      ) : null}
      {device !== current
        ? row({ value: device, label: formatTimeZoneLabel(device, new Date()) }, "This phone’s time zone")
        : null}
      <View style={styles.padded}>
      <TextField
        label="Search time zones"
        placeholder="Search, e.g. London"
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
        clearButtonMode="while-editing"
      />
      </View>
    </View>
  );

  return (
    <SectionList
      style={styles.list}
      sections={sections}
      keyExtractor={(zone) => zone.value}
      renderItem={({ item }) => row(item)}
      renderSectionHeader={({ section }) => (
        <AppText variant="label" tone="muted" style={styles.section}>
          {section.title}
        </AppText>
      )}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <AppText tone="muted" style={styles.empty}>
          No time zones match “{query}”.
        </AppText>
      }
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
      stickySectionHeadersEnabled
      initialNumToRender={30}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colours.bg },
  header: { gap: space.md, paddingTop: PAGE_PADDING, paddingBottom: space.sm },
  padded: { paddingHorizontal: PAGE_PADDING },
  section: {
    backgroundColor: colours.bg,
    paddingHorizontal: PAGE_PADDING,
    paddingTop: space.md,
    paddingBottom: space.xs,
  },
  row: {
    minHeight: MIN_TOUCH + 4,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: PAGE_PADDING,
    paddingVertical: space.sm,
  },
  pressed: { backgroundColor: colours.active },
  rowText: { flex: 1 },
  empty: { paddingHorizontal: PAGE_PADDING },
});
