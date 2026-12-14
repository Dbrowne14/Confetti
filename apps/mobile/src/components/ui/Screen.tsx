import { cloneElement } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type RefreshControlProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getTabBarClearance } from "@/components/navigation/layout";
import { StatusBarFill } from "@/components/navigation/StatusBarFill";
import { colours, PAGE_PADDING, space } from "@/theme";

// Where the screen is shown decides which safe-area edges it pads:
// - "tab": a main tab; clears the status bar and the floating tab bar.
// Screens that start under the status bar (tab, full, Android modals) get a
// solid fill behind it, so content scrolls under the time without clashing.
// - "modal": a sheet. iOS sheets sit below the status bar already; Android
//   shows them full screen, so they need the top inset there.
// - "stack": pushed under a native header, which handles the top.
// - "full": a full screen with no header or tab bar (log in, sign up).
type Variant = "tab" | "modal" | "stack" | "full";

type ScreenProps = {
  children: React.ReactNode;
  variant?: Variant;
  scroll?: boolean;
  // Forms: keep the focused field above the keyboard.
  keyboard?: boolean;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  contentStyle?: StyleProp<ViewStyle>;
};

export const Screen = ({
  children,
  variant = "tab",
  scroll = true,
  keyboard = false,
  refreshControl,
  contentStyle,
}: ScreenProps) => {
  const insets = useSafeAreaInsets();
  const top =
    variant === "tab" || variant === "full" || (variant === "modal" && Platform.OS === "android")
      ? insets.top
      : 0;
  const bottom = variant === "tab" ? getTabBarClearance(insets.bottom) : insets.bottom + space.xl;
  const padding = { paddingTop: top + space.sm, paddingBottom: bottom };
  // Content scrolls under the status bar, so it gets a solid fill.
  const fill = top > 0 ? <StatusBarFill /> : null;
  // The pull-to-refresh spinner starts at the top of the scroll view, behind
  // that fill; move it down below the status bar so it can be seen.
  const refresh =
    refreshControl && top > 0
      ? cloneElement(refreshControl, { progressViewOffset: top })
      : refreshControl;

  if (!scroll) {
    return (
      <View style={[styles.root, styles.content, padding, contentStyle]}>
        {children}
        {fill}
      </View>
    );
  }

  const scrollView = (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, padding, contentStyle]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
      // iOS moves the content above the keyboard itself, including in sheets.
      automaticallyAdjustKeyboardInsets={keyboard}
      refreshControl={refresh}
    >
      {children}
    </ScrollView>
  );

  return keyboard && Platform.OS === "android" ? (
    <KeyboardAvoidingView style={styles.root} behavior="padding">
      {scrollView}
      {fill}
    </KeyboardAvoidingView>
  ) : (
    <View style={styles.root}>
      {scrollView}
      {fill}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colours.bg },
  content: { paddingHorizontal: PAGE_PADDING, gap: space.xl },
});
