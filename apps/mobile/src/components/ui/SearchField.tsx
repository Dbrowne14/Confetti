import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { ClearIcon, SearchIcon } from "@/components/icons/Icons";
import { colours, fontFamily, MIN_TOUCH, radius, space } from "@/theme";
import { AppText } from "./AppText";

// A 44pt search field with a magnifier, a clear (×) button once there's
// text, and (when `onCancel` is given) a coral Cancel beside it.
export const SearchField = ({
  value,
  onChangeText,
  onCancel,
  placeholder = "Search by name",
  autoFocus = true,
}: {
  value: string;
  onChangeText: (text: string) => void;
  onCancel?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
}) => {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.row}>
      <View style={[styles.field, focused && styles.focused]}>
        <SearchIcon size={16} colour={colours.muted} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colours.placeholder}
          accessibilityLabel="Search birthdays by name"
          autoFocus={autoFocus}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          clearButtonMode="never"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.input}
          maxFontSizeMultiplier={1.4}
        />
        {value ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            onPress={() => onChangeText("")}
            hitSlop={10}
            style={styles.clear}
          >
            <ClearIcon size={18} />
          </Pressable>
        ) : null}
      </View>
      {onCancel ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cancel search"
          onPress={onCancel}
          style={styles.cancel}
        >
          <AppText variant="bodyStrong" style={styles.cancelText}>
            Cancel
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space.md, minHeight: 56 },
  field: {
    flex: 1,
    height: MIN_TOUCH,
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    paddingLeft: space.md,
    paddingRight: space.sm,
    borderRadius: radius.full,
    backgroundColor: colours.surface,
    borderWidth: 1.5,
    borderColor: colours.line,
  },
  focused: { borderColor: colours.ink },
  input: {
    flex: 1,
    height: "100%",
    fontFamily: fontFamily.regular,
    fontSize: 16,
    color: colours.ink,
  },
  clear: { width: 28, height: 28, alignItems: "center", justifyContent: "center" },
  cancel: { minHeight: MIN_TOUCH, justifyContent: "center" },
  cancelText: { color: colours.coral },
});
