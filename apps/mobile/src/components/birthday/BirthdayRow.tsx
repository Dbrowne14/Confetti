import { StyleSheet, View } from "react-native";
import { compareColours } from "@confetti/core/colour";
import { monthNames } from "@confetti/core/dates";
import { UNCATEGORISED_COLOUR } from "@confetti/core/palette";
import { onColourText } from "@confetti/core/tokens";
import type { Circle, Person } from "@confetti/core/types";
import { AppText } from "@/components/ui/AppText";
import { colours, fontFamily, radius, space } from "@/theme";


// Month/day disc in the person's circle colour.
export const BirthdayBadge = ({
  person,
  circle,
  size = 48,
}: {
  person: Person;
  circle: Circle | undefined;
  size?: number;
}) => {
  const background = circle?.colour ?? UNCATEGORISED_COLOUR.disc;
  const text = onColourText[compareColours(background)];
  return (
    <View
      style={[styles.badge, { width: size, height: size, backgroundColor: background }]}
      accessible={false}
    >
      <AppText style={[styles.month, { color: text }]} maxFontSizeMultiplier={1.2}>
        {monthNames[person.birthMonth - 1].slice(0, 3)}
      </AppText>
      <AppText style={[styles.day, { color: text }]} maxFontSizeMultiplier={1.2}>
        {person.birthDay}
      </AppText>
    </View>
  );
};

// Badge, name and "Circle · turns 31", as the web's BirthdayRow.
export const BirthdayRow = ({
  person,
  circle,
  occurrenceYear,
}: {
  person: Person;
  circle: Circle | undefined;
  occurrenceYear: number;
}) => {
  const name = [person.firstName, person.surname].filter(Boolean).join(" ");
  const age = person.birthYear === null ? null : occurrenceYear - person.birthYear;
  return (
    <View style={styles.row}>
      <BirthdayBadge person={person} circle={circle} />
      <View style={styles.text}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {name}
        </AppText>
        <AppText variant="small" tone="muted" numberOfLines={1}>
          {circle?.name ?? "Uncategorised"}
          {age === null ? "" : ` · turns ${age}`}
        </AppText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: "row", alignItems: "center", gap: space.md },
  text: { flex: 1, minWidth: 0 },
  badge: { borderRadius: radius.full, alignItems: "center", justifyContent: "center" },
  month: {
    fontFamily: fontFamily.semibold,
    fontSize: 9,
    lineHeight: 10,
    letterSpacing: 1.1,
    textTransform: "uppercase",
  },
  day: {
    fontFamily: fontFamily.semibold,
    fontSize: 18,
    lineHeight: 20,
    fontVariant: ["tabular-nums"],
    color: colours.ink,
  },
});
