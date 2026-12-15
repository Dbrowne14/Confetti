import { useEffect, useState } from "react";
import { Animated, Easing, type StyleProp, type ViewStyle } from "react-native";
import type { Pieces } from "@/data/OwnBirthdayProvider";

// Your birthday's confetti pieces (Phase 7.9): hidden while it's unknown
// whether today's burst has played, then bursting outwards from `origin`
// (the logo square's corner) over about 800 ms, ease-out, and settling.
// "still" just shows them (repeat visits, Reduce Motion).
export const Burst = ({
  pieces,
  origin = "left bottom",
  style,
  children,
}: {
  pieces: Pieces;
  origin?: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) => {
  const [progress] = useState(() => new Animated.Value(pieces === "still" ? 1 : 0));

  useEffect(() => {
    if (pieces === "pending") return;
    if (pieces === "still") {
      progress.setValue(1);
      return;
    }
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: 800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [pieces, progress]);

  return (
    <Animated.View
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        style,
        {
          transformOrigin: origin,
          opacity: pieces === "pending" ? 0 : progress.interpolate({ inputRange: [0, 0.45, 1], outputRange: [0, 1, 1] }),
          transform: [
            { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] }) },
            { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ["-25deg", "0deg"] }) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};
