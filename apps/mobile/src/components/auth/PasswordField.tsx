import { useState, type Ref } from "react";
import { Pressable, StyleSheet, View, type TextInputInstance } from "react-native";
import { TextField } from "@/components/ui/TextField";
import { AppText } from "@/components/ui/AppText";
import { MIN_TOUCH, space } from "@/theme";

type PasswordFieldProps = React.ComponentProps<typeof TextField> & {
  ref?: Ref<TextInputInstance>;
  // "new-password" lets iOS suggest a strong password and save it.
  purpose: "current" | "new";
};

export const PasswordField = ({ purpose, ...rest }: PasswordFieldProps) => {
  const [visible, setVisible] = useState(false);
  return (
    <View>
      <TextField
        secureTextEntry={!visible}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete={purpose === "new" ? "new-password" : "current-password"}
        textContentType={purpose === "new" ? "newPassword" : "password"}
        style={styles.input}
        {...rest}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={visible ? "Hide password" : "Show password"}
        onPress={() => setVisible((v) => !v)}
        style={[styles.toggle, rest.showLabel ? styles.toggleBelowLabel : null]}
        hitSlop={4}
      >
        <AppText variant="smallStrong" tone="muted">
          {visible ? "Hide" : "Show"}
        </AppText>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  input: { paddingRight: 64 },
  toggle: {
    position: "absolute",
    right: space.xs,
    top: 0,
    height: MIN_TOUCH,
    paddingHorizontal: space.md,
    justifyContent: "center",
  },
  toggleBelowLabel: { top: 18 },
});
