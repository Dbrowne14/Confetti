import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import { AccessibilityInfo, Animated, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { circleColours } from "@confetti/core/tokens";
import { colours, fontFamily, radius, shadows, space } from "@/theme";
import { AppText } from "./AppText";

const DURATION_MS = 3000;

type ToastContextValue = { showToast: (message: string) => void };

const ToastContext = createContext<ToastContextValue | null>(null);

// One short confirmation at a time ("3 people added to Uni"): an ink pill
// with a green dot under the status bar, as the web's toast. Read out by
// screen readers; never takes touches.
export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toast, setToast] = useState<{ message: string; key: number } | null>(null);

  const showToast = useCallback((message: string) => {
    setToast({ message, key: Date.now() });
    AccessibilityInfo.announceForAccessibility(message);
  }, []);

  // Stable, so data refreshes re-rendering the provider don't restart the
  // timer.
  const hideToast = useCallback(() => setToast(null), []);
  const value = useMemo(() => ({ showToast }), [showToast]);
  return (
    <ToastContext value={value}>
      {children}
      {toast ? (
        <ToastPill key={toast.key} message={toast.message} onDone={hideToast} />
      ) : null}
    </ToastContext>
  );
};

export const useToast = () => {
  const context = use(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
};

const ToastPill = ({ message, onDone }: { message: string; onDone: () => void }) => {
  const { top } = useSafeAreaInsets();
  const [opacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    const timer = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }).start(onDone);
    }, DURATION_MS);
    return () => clearTimeout(timer);
  }, [opacity, onDone]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.wrapper, { top: top + space.sm, opacity }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={styles.pill}>
        <View style={styles.dot} />
        <AppText style={styles.text} numberOfLines={2} maxFontSizeMultiplier={1.3}>
          {message}
        </AppText>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: { position: "absolute", left: 0, right: 0, alignItems: "center", zIndex: 100 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    maxWidth: "90%",
    minHeight: 44,
    paddingHorizontal: 18,
    paddingVertical: space.sm,
    borderRadius: radius.full,
    backgroundColor: colours.ink,
    boxShadow: shadows.raised,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: circleColours.green },
  text: { flexShrink: 1, fontFamily: fontFamily.semibold, fontSize: 14, lineHeight: 18, color: colours.surface },
});
