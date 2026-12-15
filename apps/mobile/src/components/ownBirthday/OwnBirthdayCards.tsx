import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { formatDaysAway } from "@confetti/core/birthdays";
import { formatLongDate } from "@confetti/core/dates";
import {
  formatHappyBirthday,
  formatOwnBirthdayDetail,
  formatTurningToday,
  OWN_BIRTHDAY_TITLE,
  type OwnBirthdayStatus,
} from "@confetti/core/ownBirthday";
import { LogoMark } from "@/components/brand/LogoMark";
import { AppText } from "@/components/ui/AppText";
import { useOwnBirthday } from "@/data/OwnBirthdayProvider";
import { colours, fontFamily, radius, space, typography } from "@/theme";
import { Burst } from "./Burst";

// Your own birthday isn't a person: its cards open the Birthday setting.
const openSetting = () => router.push("/account/birthday");

const Countdown = ({ daysUntil }: { daysUntil: number }) => (
  <View style={styles.pill}>
    <AppText style={styles.pillText} maxFontSizeMultiplier={1.3}>
      {formatDaysAway(daysUntil)}
    </AppText>
  </View>
);

const label = (status: OwnBirthdayStatus) =>
  `${OWN_BIRTHDAY_TITLE}, ${formatOwnBirthdayDetail(status)}, ${formatDaysAway(status.daysUntil)}`;

// Next up, within 30 days: the first card.
export const OwnBirthdayCard = ({ status }: { status: OwnBirthdayStatus }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label(status)}
    onPress={openSetting}
    style={({ pressed }) => [styles.card, styles.nextCard, pressed && styles.pressed]}
  >
    <View style={styles.disc}>
      <LogoMark size={30} />
    </View>
    <View style={styles.text}>
      <AppText variant="bodyStrong" numberOfLines={1}>
        {OWN_BIRTHDAY_TITLE}
      </AppText>
      <AppText variant="small" tone="muted" numberOfLines={1}>
        {formatOwnBirthdayDetail(status)}
      </AppText>
    </View>
    <Countdown daysUntil={status.daysUntil} />
  </Pressable>
);

// Upcoming: your row, in date order, coral.
export const OwnBirthdayRow = ({ status }: { status: OwnBirthdayStatus }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label(status)}
    onPress={openSetting}
    style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
  >
    <View style={[styles.disc, styles.rowDisc]}>
      <LogoMark size={26} />
    </View>
    <View style={styles.text}>
      <AppText variant="bodyStrong" numberOfLines={1}>
        {OWN_BIRTHDAY_TITLE}
      </AppText>
      <AppText variant="small" tone="muted" numberOfLines={1}>
        {formatOwnBirthdayDetail(status)}
      </AppText>
    </View>
    <Countdown daysUntil={status.daysUntil} />
  </Pressable>
);

// On the day: the greeting, above Next up.
export const OwnBirthdayGreeting = ({ status }: { status: OwnBirthdayStatus }) => {
  const { displayName, pieces } = useOwnBirthday();
  const greeting = formatHappyBirthday(displayName);
  const line = formatTurningToday(status);
  return (
    <View style={styles.greetingSection}>
      <AppText variant="label" tone="muted" accessibilityRole="header" style={styles.sectionLabel}>
        Today
      </AppText>
      <View style={[styles.card, styles.greeting]} accessible accessibilityLabel={`${greeting}. ${line}`}>
        <Burst pieces={pieces} origin="0% 100%" style={styles.scatter}>
          <Svg width={128} height={96} viewBox="0 0 120 90">
            <Rect x={70} y={14} width={12} height={5} rx={1.8} fill={colours.coral} transform="rotate(-28 76 16.5)" />
            <Path d="M96 8 104 10 98 16z" fill="#e0a33c" />
            <Circle cx={108} cy={36} r={3.4} fill="#2e4a6b" />
            <Path d="M84 50c1.6-2 3.2 2 4.8 0s3.2 2 4.8 0" stroke="#6e9e6a" strokeWidth={2.4} strokeLinecap="round" fill="none" />
            <Circle cx={58} cy={30} r={2.4} fill="#bfa8e8" />
            <Rect x={112} y={60} width={8} height={3.4} rx={1.2} fill="#e68fab" transform="rotate(24 116 61.7)" />
          </Svg>
        </Burst>
        <LogoMark size={36} />
        <AppText style={styles.date}>{formatLongDate(status.date).toUpperCase()}</AppText>
        <AppText style={styles.happy} maxFontSizeMultiplier={1.3}>
          {greeting}
        </AppText>
        <AppText variant="body" tone="muted">
          {line}
        </AppText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    borderRadius: radius.lg,
    padding: space.md,
  },
  nextCard: { backgroundColor: colours.raised, borderWidth: 1.5, borderColor: colours.coral },
  row: { backgroundColor: colours.coralLight, borderWidth: 1, borderColor: "rgba(245,134,107,0.45)" },
  pressed: { opacity: 0.85 },
  disc: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colours.coralLight,
  },
  rowDisc: { width: 44, height: 44, borderRadius: 22, backgroundColor: colours.raised },
  text: { flex: 1, minWidth: 0, gap: 2 },
  pill: { borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: space.xs, backgroundColor: colours.coral },
  pillText: {
    fontFamily: fontFamily.bold,
    fontSize: 12,
    lineHeight: 16,
    color: colours.ink,
    fontVariant: ["tabular-nums"],
  },
  // Sits where Next up would, 14 below the header (as Next up).
  greetingSection: { marginTop: 14 - space.xl, gap: space.sm },
  sectionLabel: { paddingLeft: 4 },
  greeting: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: space.sm,
    padding: space.xl,
    backgroundColor: colours.raised,
    borderWidth: 1.5,
    borderColor: colours.coral,
    overflow: "hidden",
  },
  scatter: { position: "absolute", top: 0, right: 0, width: 128, height: 96 },
  date: { fontFamily: fontFamily.bold, fontSize: 11, lineHeight: 14, letterSpacing: 1.5, color: colours.coral },
  happy: { ...typography.title, fontSize: 32, lineHeight: 38, color: colours.ink },
});
