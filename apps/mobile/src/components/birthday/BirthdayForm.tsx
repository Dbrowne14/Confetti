import { useRef, useState } from "react";
import { Pressable, StyleSheet, View, type TextInputInstance } from "react-native";
import { router } from "expo-router";
import { formatPersonAdded } from "@confetti/core/addPeople";
import { monthNames } from "@confetti/core/dates";
import { LIMITS } from "@confetti/core/validation/records";
import type { Circle, Person } from "@confetti/core/types";
import { Banner } from "@/components/auth/Banner";
import { SheetHeader } from "@/components/navigation/SheetHeader";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { FormSection } from "@/components/ui/FormSection";
import { Pill } from "@/components/ui/Pill";
import { Screen } from "@/components/ui/Screen";
import { TextField } from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toast";
import { useData } from "@/data/DataProvider";
import { colours, radius, space } from "@/theme";

// Days each month can have; February allows the 29th (the shared validation
// checks it against the year, when there is one).
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

type Defaults = {
  firstName?: string;
  lastName?: string;
  day?: number | null;
  month?: number | null;
  year?: number | null;
  circleId?: number | null;
};

// Add and Edit birthday, as the web's forms: name, day and month (picked from
// grids), optional year, circle, and gift notes when adding (after that,
// notes are edited on the profile). Validation is the shared core rules.
export const BirthdayForm = ({
  person,
  defaults = {},
  announce = false,
}: {
  // Editing this person; adding when undefined.
  person?: Person;
  defaults?: Defaults;
  // After adding, confirm with a toast ("Sam added to Uni") when saved in a
  // circle: used when opened from a circle's "Add people".
  announce?: boolean;
}) => {
  const { circles, addPerson, editPerson } = useData();
  const { showToast } = useToast();
  const start: Defaults = person
    ? {
        firstName: person.firstName,
        lastName: person.surname ?? "",
        day: person.birthDay,
        month: person.birthMonth,
        year: person.birthYear,
        circleId: person.circleId,
      }
    : defaults;

  const [firstName, setFirstName] = useState(start.firstName ?? "");
  const [lastName, setLastName] = useState(start.lastName ?? "");
  const [day, setDay] = useState<number | null>(start.day ?? null);
  const [month, setMonth] = useState<number | null>(start.month ?? null);
  const [year, setYear] = useState(start.year ? String(start.year) : "");
  // A circle deleted since the form opened falls back to None.
  const [circleId, setCircleId] = useState<number | null>(
    circles.some((circle) => circle.id === start.circleId) ? (start.circleId ?? null) : null,
  );
  const [giftNotes, setGiftNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const lastNameRef = useRef<TextInputInstance>(null);

  const changed = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setError(null);
  };

  const chooseMonth = (value: number) => {
    setMonth(value);
    setError(null);
    // e.g. 31 then April: move to the month's last day (30).
    if (day !== null && day > DAYS_IN_MONTH[value - 1]) setDay(DAYS_IN_MONTH[value - 1]);
  };

  const save = async () => {
    if (busy) return;
    const input = {
      firstName,
      lastName,
      day: day === null ? "" : String(day),
      month: month === null ? "" : String(month),
      year,
      circleId: circleId === null ? "" : String(circleId),
    };
    setBusy(true);
    const result = person ? await editPerson(person.id, input) : await addPerson({ ...input, giftNotes });
    setBusy(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    router.back();
    const savedCircle = circles.find((circle) => circle.id === circleId);
    if (announce && !person && savedCircle) showToast(formatPersonAdded(firstName, savedCircle));
  };

  return (
    <Screen variant="modal" keyboard>
      <SheetHeader title={person ? "Edit birthday" : "Add birthday"} />
      {error ? <Banner tone="error" message={error} /> : null}

      <FormSection label="Name">
        <TextField
          label="First name"
          placeholder="First name"
          value={firstName}
          onChangeText={changed(setFirstName)}
          maxLength={LIMITS.personName}
          autoCapitalize="words"
          autoComplete="off"
          textContentType="givenName"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => lastNameRef.current?.focus()}
          autoFocus={!person}
        />
        <TextField
          ref={lastNameRef}
          label="Surname (optional)"
          placeholder="Surname (optional)"
          value={lastName}
          onChangeText={changed(setLastName)}
          maxLength={LIMITS.personName}
          autoCapitalize="words"
          autoComplete="off"
          textContentType="familyName"
          returnKeyType="done"
        />
      </FormSection>

      <FormSection label="Birthday">
        <MonthGrid selected={month} onSelect={chooseMonth} />
        <DayGrid
          selected={day}
          maxDay={month === null ? 31 : DAYS_IN_MONTH[month - 1]}
          onSelect={changed(setDay)}
        />
        <TextField
          label="Year (optional)"
          placeholder="Year (optional)"
          value={year}
          onChangeText={changed(setYear)}
          keyboardType="number-pad"
          maxLength={4}
        />
        <AppText variant="small" tone="muted">
          Year is optional. Add it to see the age they’re turning.
        </AppText>
      </FormSection>

      <FormSection label="Circle">
        <View style={styles.wrap} accessibilityLabel="Circle">
          <Pill label="None" isSelected={circleId === null} onPress={() => changed(setCircleId)(null)} />
          {circles.map((circle: Circle) => (
            <Pill
              key={circle.id}
              label={circle.name}
              colour={circle.colour}
              isSelected={circleId === circle.id}
              onPress={() => changed(setCircleId)(circle.id)}
            />
          ))}
        </View>
      </FormSection>

      {person ? null : (
        <FormSection label="Gift notes">
          <TextField
            label="Gift notes"
            placeholder="Gift ideas, things they’ve mentioned..."
            value={giftNotes}
            onChangeText={changed(setGiftNotes)}
            maxLength={LIMITS.giftNotes}
            multiline
          />
        </FormSection>
      )}

      <Button label={person ? "Save changes" : "Add birthday"} variant="accent" onPress={save} loading={busy} />
    </Screen>
  );
};

// Twelve months in a 4 × 3 grid.
const MonthGrid = ({ selected, onSelect }: { selected: number | null; onSelect: (month: number) => void }) => (
  <View style={styles.grid} accessibilityLabel="Month">
    {monthNames.map((name, index) => (
      <GridOption
        key={name}
        label={name.slice(0, 3)}
        accessibilityLabel={name}
        isSelected={selected === index + 1}
        onPress={() => onSelect(index + 1)}
        width="23%"
      />
    ))}
  </View>
);

// Days 1 to 31, seven to a row. Days the chosen month doesn't have are
// faded, can't be tapped and are skipped by screen readers (29 February is
// always allowed, for leap-day birthdays).
const DayGrid = ({
  selected,
  maxDay,
  onSelect,
}: {
  selected: number | null;
  maxDay: number;
  onSelect: (day: number) => void;
}) => (
  <View style={styles.grid} accessibilityLabel="Day">
    {Array.from({ length: 31 }, (_, index) => index + 1).map((value) => (
      <GridOption
        key={value}
        label={String(value)}
        accessibilityLabel={`Day ${value}`}
        isSelected={selected === value}
        disabled={value > maxDay}
        onPress={() => onSelect(value)}
        width="12.4%"
      />
    ))}
  </View>
);

const GridOption = ({
  label,
  accessibilityLabel,
  isSelected,
  disabled = false,
  onPress,
  width,
}: {
  label: string;
  accessibilityLabel: string;
  isSelected: boolean;
  disabled?: boolean;
  onPress: () => void;
  width: `${number}%`;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel}
    accessibilityState={{ selected: isSelected, disabled }}
    accessibilityElementsHidden={disabled}
    importantForAccessibility={disabled ? "no-hide-descendants" : "auto"}
    disabled={disabled}
    onPress={onPress}
    style={({ pressed }) => [
      styles.option,
      { width },
      isSelected ? styles.optionSelected : pressed && styles.optionPressed,
      disabled && styles.optionDisabled,
    ]}
  >
    <AppText
      variant={isSelected ? "smallStrong" : "small"}
      tone={isSelected ? "inverse" : "ink"}
      maxFontSizeMultiplier={1.3}
      style={styles.optionText}
    >
      {label}
    </AppText>
  </Pressable>
);

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: space.xs + 2 },
  option: {
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colours.border,
    backgroundColor: colours.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  optionSelected: { backgroundColor: colours.ink, borderColor: colours.ink },
  optionPressed: { backgroundColor: colours.active },
  optionDisabled: { opacity: 0.25 },
  optionText: { fontVariant: ["tabular-nums"] },
});
