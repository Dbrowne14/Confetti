import { useRef, useState } from "react";
import { StyleSheet, View, type TextInputInstance } from "react-native";
import { parsePersonInput } from "@confetti/core/validation/records";
import { SheetHeader } from "@/components/navigation/SheetHeader";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormSection } from "@/components/ui/FormSection";
import { Screen } from "@/components/ui/Screen";
import { TextField } from "@/components/ui/TextField";
import { space } from "@/theme";

// Form foundation: native keyboard flow (Next moves field to field, the sheet
// scrolls the focused field into view) and the shared validation rules from
// @confetti/core. Saving, date pickers and circles come in Phase 6.
export default function AddBirthdayScreen() {
  const [values, setValues] = useState({
    firstName: "",
    lastName: "",
    day: "",
    month: "",
    year: "",
    giftNotes: "",
  });
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const lastName = useRef<TextInputInstance>(null);
  const day = useRef<TextInputInstance>(null);
  const month = useRef<TextInputInstance>(null);
  const year = useRef<TextInputInstance>(null);
  const notes = useRef<TextInputInstance>(null);

  const set = (field: keyof typeof values) => (text: string) => {
    setValues((current) => ({ ...current, [field]: text }));
    setResult(null);
  };

  const check = () => {
    const parsed = parsePersonInput({ ...values, circleId: null });
    setResult(
      parsed.ok
        ? { ok: true, message: "Looks good. Saving arrives in a later phase." }
        : { ok: false, message: parsed.error },
    );
  };

  return (
    <Screen variant="modal" keyboard>
      <SheetHeader title="Add birthday" />

      <FormSection label="Name">
        <TextField
          label="First name"
          placeholder="First name"
          value={values.firstName}
          onChangeText={set("firstName")}
          autoCapitalize="words"
          autoComplete="off"
          textContentType="givenName"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => lastName.current?.focus()}
        />
        <TextField
          ref={lastName}
          label="Surname (optional)"
          placeholder="Surname (optional)"
          value={values.lastName}
          onChangeText={set("lastName")}
          autoCapitalize="words"
          autoComplete="off"
          textContentType="familyName"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => day.current?.focus()}
        />
      </FormSection>

      <FormSection label="Birthday">
        <View style={styles.dateRow}>
          <View style={styles.dateField}>
            <TextField ref={day} label="Day" placeholder="Day" value={values.day} onChangeText={set("day")} keyboardType="number-pad" maxLength={2} />
          </View>
          <View style={styles.dateField}>
            <TextField ref={month} label="Month, 1 to 12" placeholder="Month" value={values.month} onChangeText={set("month")} keyboardType="number-pad" maxLength={2} />
          </View>
          <View style={styles.yearField}>
            <TextField ref={year} label="Year (optional)" placeholder="Year (optional)" value={values.year} onChangeText={set("year")} keyboardType="number-pad" maxLength={4} />
          </View>
        </View>
      </FormSection>

      <FormSection label="Gift notes">
        <TextField
          ref={notes}
          label="Gift notes"
          placeholder="Ideas, sizes, things they love…"
          value={values.giftNotes}
          onChangeText={set("giftNotes")}
          multiline
        />
      </FormSection>

      {result ? (
        <Card accessibilityLiveRegion="polite">
          <AppText variant="small" tone={result.ok ? "ink" : "danger"}>
            {result.message}
          </AppText>
        </Card>
      ) : null}

      <Button label="Check details" onPress={check} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  dateRow: { flexDirection: "row", gap: space.sm },
  dateField: { flex: 1 },
  yearField: { flex: 1.6 },
});
