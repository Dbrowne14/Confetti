import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { mainDestinations, type MainDestination } from "@confetti/core/navigation";
import { NavIcon, PlusIcon } from "@/components/icons/Icons";
import { AppText } from "@/components/ui/AppText";
import { colours, fontFamily } from "@/theme";
import { ADD_BUTTON_SIZE, getTabBarBottom, TAB_BAR_HEIGHT, TAB_BAR_SIDE } from "./layout";
import { TabBarBackdrop } from "./TabBarBackdrop";
import { useKeyboardVisible } from "./useKeyboardVisible";

const isDestination = (title: unknown): title is MainDestination =>
  mainDestinations.includes(title as MainDestination);

// The sand tab bar with a raised pill on the selected tab, and the coral Add
// button beside it, over a blurred strip. Hidden while the keyboard is up.
export const FloatingTabBar = ({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) => {
  const keyboardVisible = useKeyboardVisible();
  if (keyboardVisible) return null;

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <TabBarBackdrop />
      <View
        pointerEvents="box-none"
        style={[styles.row, { bottom: getTabBarBottom(insets.bottom) }]}
      >
        <View style={styles.bar} accessibilityRole="tablist">
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const title = options.title;
            if (!isDestination(title)) return null;
            const isActive = state.index === index;

            const onPress = () => {
              const event = emitter.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });
              if (!isActive && !event.defaultPrevented) navigateToTab(route.key);
            };

            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                accessibilityLabel={title}
                onPress={onPress}
                style={[styles.tab, isActive && styles.tabActive]}
              >
                <NavIcon
                  name={title}
                  size={22}
                  isActive={isActive}
                  colour={isActive ? colours.ink : colours.muted}
                />
                <AppText
                  style={styles.tabLabel}
                  tone={isActive ? "ink" : "muted"}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.15}
                >
                  {title}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add birthday"
          onPress={() => router.push("/add-birthday")}
          style={({ pressed }) => [styles.add, pressed && { opacity: 0.85 }]}
        >
          <PlusIcon size={22} strokeWidth={1.8} />
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    position: "absolute",
    left: TAB_BAR_SIDE,
    right: TAB_BAR_SIDE,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  bar: {
    flex: 1,
    height: TAB_BAR_HEIGHT,
    flexDirection: "row",
    alignItems: "stretch",
    padding: 6,
    gap: 2,
    borderRadius: TAB_BAR_HEIGHT / 2,
    backgroundColor: colours.tabBar,
    borderWidth: 1,
    borderColor: colours.line,
    boxShadow: "0 12px 28px -12px rgba(59,36,25,0.35)",
  },
  // Each tab sizes to its label, so "Reminders" isn't squeezed.
  tab: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: "auto",
    paddingHorizontal: 10,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  tabActive: {
    backgroundColor: colours.raised,
    boxShadow: "0 2px 6px rgba(59,36,25,0.14)",
  },
  tabLabel: { fontSize: 11, lineHeight: 13, fontFamily: fontFamily.semibold },
  add: {
    width: ADD_BUTTON_SIZE,
    height: ADD_BUTTON_SIZE,
    borderRadius: ADD_BUTTON_SIZE / 2,
    backgroundColor: colours.coral,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 8px 20px -8px rgba(59,36,25,0.35)",
  },
});
