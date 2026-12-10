import { StyleSheet, View } from "react-native";
import { getAgeTurning, isLeapDayMoved, LEAP_DAY_NOTE } from "@confetti/core/birthdays";
import { compareColours } from "@confetti/core/colour";
import { formatShortDate, monthNames } from "@confetti/core/dates";
import { UNCATEGORISED_COLOUR } from "@confetti/core/palette";
import { getFullName, splitMatches } from "@confetti/core/search";
import { onColourText } from "@confetti/core/tokens";
import type { Circle, Person } from "@confetti/core/types";
import { AppText } from "@/components/ui/AppText";
import { colours, fontFamily, radius, space } from "@/theme";

// Month/day disc in the person's circle colour, for the day it's celebrated
// (`date`): a 29 February birthday shows 28 in non-leap years.
export const BirthdayBadge = ({
  date,
  circle,
  size = 48,
}: {
  date: Date;
  circle: Circle | undefined;
  size?: number;
}) => {
  const background = circle?.colour ?? UNCATEGORISED_COLOUR.disc;
  const text = circle ? onColourText[compareColours(background)] : colours.ink;
  const scale = size / 48;
  return (
    <View
      style={[styles.badge, { width: size, height: size, backgroundColor: background }]}
      accessible={false}
    >
      <AppText
        style={[styles.month, { color: text, fontSize: 9 * scale, lineHeight: 10 * scale }]}
        maxFontSizeMultiplier={1.2}
      >
        {monthNames[date.getMonth()].slice(0, 3)}
      </AppText>
      <AppText
        style={[styles.day, { color: text, fontSize: 18 * scale, lineHeight: 20 * scale }]}
        maxFontSizeMultiplier={1.2}
      >
        {date.getDate()}
      </AppText>
    </View>
  );
};

// What the line under the name says:
// - "circle-age": "family · turns 78" (Upcoming, search, day sheet)
// - "circle-date": "Uncategorised · Fri 11 Dec" (Next up)
// - "age": "turns 78", or the date without a birth year (a circle's own list)
// A moved leap-day birthday always says "Born 29 Feb · celebrating 28th".
export type BirthdayDetail = "circle-age" | "circle-date" | "age";

const getDetail = (person: Person, circle: Circle | undefined, date: Date, detail: BirthdayDetail) => {
  if (isLeapDayMoved(person, date)) return LEAP_DAY_NOTE;
  const circleName = circle?.name ?? "Uncategorised";
  const age = getAgeTurning(person.birthYear, date.getFullYear());
  const turns = age === null ? null : `turns ${age}`;
  if (detail === "circle-date") return `${circleName} · ${formatShortDate(date)}`;
  if (detail === "age") return turns ?? formatShortDate(date);
  return turns ? `${circleName} · ${turns}` : circleName;
};

// Disc, name and detail line. `highlight` marks the characters matching a
// search in coral bold.
export const BirthdayRow = ({
  person,
  circle,
  date,
  detail = "circle-age",
  highlight,
}: {
  person: Person;
  circle: Circle | undefined;
  date: Date;
  detail?: BirthdayDetail;
  highlight?: string;
}) => {
  const name = getFullName(person);
  return (
    <View style={styles.row}>
      <BirthdayBadge date={date} circle={circle} />
      <View style={styles.text}>
        <AppText style={styles.name} numberOfLines={1}>
          {highlight
            ? splitMatches(name, highlight).map((run, index) =>
                run.match ? (
                  <AppText key={index} style={[styles.name, styles.match]}>
                    {run.text}
                  </AppText>
                ) : (
                  run.text
                ),
              )
            : name}
        </AppText>
        <AppText variant="small" tone="muted" numberOfLines={1}>
          {getDetail(person, circle, date, detail)}
        </AppText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: "row", alignItems: "center", gap: space.md },
  text: { flex: 1, minWidth: 0, gap: 1 },
  name: { fontFamily: fontFamily.bold, fontSize: 16, lineHeight: 21, color: colours.ink },
  match: { color: colours.coral },
  badge: { borderRadius: radius.full, alignItems: "center", justifyContent: "center" },
  month: {
    fontFamily: fontFamily.semibold,
    letterSpacing: 1.1,
    textTransform: "uppercase",
  },
  day: {
    fontFamily: fontFamily.semibold,
    fontVariant: ["tabular-nums"],
  },
});
