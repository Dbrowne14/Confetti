import { type Ref } from "react";
import { StyleSheet, type TextInputInstance } from "react-native";
import { OTP_MAX_LENGTH } from "@confetti/core/validation/auth";
import { TextField } from "@/components/ui/TextField";
import { fontFamily } from "@/theme";

// The code from a Confetti email. iOS offers it above the keyboard when it
// arrives in Mail (oneTimeCode).
export const CodeField = (
  props: Omit<React.ComponentProps<typeof TextField>, "label"> & { ref?: Ref<TextInputInstance> },
) => (
  <TextField
    label="Code from the email"
    placeholder="Code"
    keyboardType="number-pad"
    textContentType="oneTimeCode"
    autoComplete="one-time-code"
    // Room for pasted spaces or dashes; they're stripped before checking.
    maxLength={OTP_MAX_LENGTH + 4}
    style={styles.code}
    {...props}
  />
);

const styles = StyleSheet.create({
  code: { fontFamily: fontFamily.semibold, fontSize: 22, letterSpacing: 4, textAlign: "center" },
});
