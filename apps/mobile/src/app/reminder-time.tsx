import { useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { DELIVERY_TIMES, formatDeliveryTime } from "@confetti/core/reminders";
import { Banner } from "@/components/auth/Banner";
import { SheetHeader } from "@/components/navigation/SheetHeader";
import { AppText } from "@/components/ui/AppText";
import { useData } from "@/data/DataProvider";
import { colours, MIN_TOUCH, PAGE_PADDING, space } from "@/theme";

const ROW_HEIGHT = MIN_TOUCH + 4;

// Delivery time in 15-minute steps (the server checks every 15 minutes).
export default function ReminderTimeScreen() {
  const { reminderSettings, saveReminderSettings } = useData();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<number | null>(null);
  const selected = saving ?? reminderSettings.deliveryMinutes;

  const choose = async (minutes: number) => {
    setSaving(minutes);
    setError(null);
    const result = await saveReminderSettings({ ...reminderSettings, deliveryMinutes: minutes });
    if (!result.success) {
      setSaving(null);
      setError(result.error);
      return;
    }
    router.back();
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <SheetHeader title="Delivery time" subtitle="When reminders arrive, in your time zone." />
        {error ? <Banner tone="error" message={error} /> : null}
      </View>
      <FlatList
        data={DELIVERY_TIMES}
        keyExtractor={(minutes) => String(minutes)}
        getItemLayout={(_, index) => ({ length: ROW_HEIGHT, offset: ROW_HEIGHT * index, index })}
        initialScrollIndex={Math.max(0, DELIVERY_TIMES.indexOf(selected) - 3)}
        renderItem={({ item: minutes }) => {
          const isSelected = minutes === selected;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              disabled={saving !== null}
              onPress={() => choose(minutes)}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <AppText variant={isSelected ? "bodyStrong" : "body"} style={styles.time}>
                {formatDeliveryTime(minutes)}
              </AppText>
              {isSelected ? <View style={styles.dot} /> : null}
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colours.bg },
  header: { padding: PAGE_PADDING, paddingTop: space.xxl, gap: space.md },
  row: {
    height: ROW_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: PAGE_PADDING,
  },
  pressed: { backgroundColor: colours.active },
  time: { fontVariant: ["tabular-nums"] },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colours.coral },
});
