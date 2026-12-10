import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TAB_BAR_GAP, TAB_BAR_HEIGHT } from "@/components/navigation/layout";
import { colours, PAGE_PADDING, space } from "@/theme";

// Where the screen is shown decides which safe-area edges it pads:
// - "tab": a main tab; clears the status bar and the floating tab bar.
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
  refreshControl?: ScrollViewProps["refreshControl"];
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
  const bottom =
    variant === "tab"
      ? insets.bottom + TAB_BAR_GAP + TAB_BAR_HEIGHT + space.xl
      : insets.bottom + space.xl;
  const padding = { paddingTop: top + space.lg, paddingBottom: bottom };

  if (!scroll) {
    return <View style={[styles.root, styles.content, padding, contentStyle]}>{children}</View>;
  }

  const scrollView = (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, padding, contentStyle]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
      // iOS moves the content above the keyboard itself, including in sheets.
      automaticallyAdjustKeyboardInsets={keyboard}
      refreshControl={refreshControl}
    >
      {children}
    </ScrollView>
  );

  return keyboard && Platform.OS === "android" ? (
    <KeyboardAvoidingView style={styles.root} behavior="padding">
      {scrollView}
    </KeyboardAvoidingView>
  ) : (
    scrollView
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colours.bg },
  content: { paddingHorizontal: PAGE_PADDING, gap: space.xl },
});
