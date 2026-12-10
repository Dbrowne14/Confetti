import { StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { days, monthNames, parseIsoDate } from "@confetti/core/dates";
import { SheetHeader } from "@/components/navigation/SheetHeader";
import { Button } from "@/components/ui/Button";
import { colours, PAGE_PADDING, space } from "@/theme";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

// One day's birthdays, as the web's day sheet (half-height, drag to expand).
export default function DaySheet() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const valid = typeof date === "string" && ISO_DATE.test(date);
  const day = valid ? parseIsoDate(date) : null;
  const title = day
    ? `${days[(day.getDay() + 6) % 7]} ${day.getDate()} ${monthNames[day.getMonth()]}`
    : "Day";
  const short = day ? `${day.getDate()} ${monthNames[day.getMonth()]}` : "";

  return (
    <View style={styles.sheet}>
      <SheetHeader title={title} subtitle="No birthdays" />
      <Button
        variant="dashed"
        label={day ? `+ Add a birthday on ${short}` : "+ Add a birthday"}
        onPress={() => router.push("/add-birthday")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    flex: 1,
    gap: space.xl,
    padding: PAGE_PADDING,
    paddingTop: space.xxl,
    backgroundColor: colours.surface,
  },
});
