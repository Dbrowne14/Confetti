import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { mainDestinations, type MainDestination } from "@confetti/core/navigation";
import { NavIcon, PlusIcon } from "@/components/icons/Icons";
import { AppText } from "@/components/ui/AppText";
import { colours, fontFamily, MIN_TOUCH, radius, shadows, space } from "@/theme";
import { TAB_BAR_GAP, TAB_BAR_HEIGHT } from "./layout";

const isDestination = (title: unknown): title is MainDestination =>
  mainDestinations.includes(title as MainDestination);

// The web's floating pill nav and coral Add button, as a native tab bar.
export const FloatingTabBar = ({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) => (
  <View
    pointerEvents="box-none"
    style={[styles.container, { bottom: insets.bottom + TAB_BAR_GAP }]}
  >
    <View style={styles.pill} accessibilityRole="tablist">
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
            <NavIcon name={title} isActive={isActive} colour={isActive ? colours.ink : colours.muted} />
            <AppText
              style={styles.tabLabel}
              tone={isActive ? "ink" : "muted"}
              maxFontSizeMultiplier={1.2}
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
      <PlusIcon size={18} />
    </Pressable>
  </View>
);

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: space.sm,
  },
  pill: {
    height: TAB_BAR_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    padding: space.xs,
    borderRadius: radius.full,
    backgroundColor: colours.surface,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.7)",
    boxShadow: shadows.pill,
  },
  tab: {
    minWidth: MIN_TOUCH + 18,
    height: TAB_BAR_HEIGHT - space.sm - 2,
    paddingHorizontal: space.sm,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  tabActive: { backgroundColor: colours.active },
  tabLabel: { fontSize: 10, lineHeight: 12, fontFamily: fontFamily.semibold },
  add: {
    width: TAB_BAR_HEIGHT - 4,
    height: TAB_BAR_HEIGHT - 4,
    borderRadius: radius.full,
    backgroundColor: colours.coral,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: shadows.raised,
  },
});
