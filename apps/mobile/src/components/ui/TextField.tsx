import { useState } from "react";
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from "react-native";
import type { Ref } from "react";
import { colours, fontFamily, MIN_TOUCH, radius, space } from "@/theme";
import { AppText } from "./AppText";

type TextFieldProps = TextInputProps & {
  ref?: Ref<TextInputInstance>;
  // Read by screen readers; shown above the field unless a FormSection
  // already labels it.
  label: string;
  showLabel?: boolean;
  error?: string | null;
};

export const TextField = ({
  label,
  showLabel = false,
  error,
  multiline,
  onFocus,
  onBlur,
  style,
  ...rest
}: TextFieldProps) => {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.wrapper}>
      {showLabel ? (
        <AppText variant="label" tone="muted">
          {label}
        </AppText>
      ) : null}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colours.placeholder}
        selectionColor={colours.ink}
        multiline={multiline}
        maxFontSizeMultiplier={1.6}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[
          styles.input,
          multiline && styles.multiline,
          focused && styles.focused,
          error ? styles.invalid : null,
          style,
        ]}
        {...rest}
      />
      {error ? (
        <AppText variant="small" tone="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { gap: space.xs },
  input: {
    minHeight: MIN_TOUCH,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colours.border,
    backgroundColor: colours.surface,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    fontFamily: fontFamily.regular,
    fontSize: 16, // 16+ stops iOS zooming and reads comfortably
    color: colours.ink,
  },
  multiline: { minHeight: 96, textAlignVertical: "top", paddingTop: space.md },
  focused: { borderColor: colours.ink },
  invalid: { borderColor: colours.danger },
});
