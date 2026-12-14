import { Pressable, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronRightIcon, PersonCheckIcon, PlusIcon } from "@/components/icons/Icons";
import { AppText } from "@/components/ui/AppText";
import { useData } from "@/data/DataProvider";
import { colours, PAGE_PADDING, radius, space } from "@/theme";

// "Add people to Uni": the two ways to fill a circle. A short native sheet
// over the circle screen (swipe down or tap outside to close).
export default function AddPeopleSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { circles } = useData();
  const circle = circles.find((c) => String(c.id) === id);

  // Close this sheet, then open the next screen from the circle.
  const open = (go: () => void) => {
    router.back();
    go();
  };

  if (!circle) {
    return (
      <View style={styles.content}>
        <AppText variant="body" tone="muted">
          This circle no longer exists.
        </AppText>
      </View>
    );
  }

  return (
    <View style={styles.content}>
      <View style={styles.heading}>
        <AppText variant="title" accessibilityRole="header">
          Add people to {circle.name}
        </AppText>
        <AppText variant="small" tone="muted">
          Each person belongs to one circle.
        </AppText>
      </View>
      <View style={styles.options}>
        <OptionRow
          title="Add from your birthdays"
          subtitle="Pick people already in Confetti"
          icon={<PersonCheckIcon size={20} />}
          tile={colours.neutral}
          onPress={() =>
            open(() => router.push({ pathname: "/circle/pick/[id]", params: { id: circle.id } }))
          }
        />
        <OptionRow
          title="New birthday"
          subtitle="Someone who isn’t in Confetti yet"
          icon={<PlusIcon size={18} strokeWidth={2} />}
          tile={colours.coral}
          onPress={() =>
            open(() =>
              router.push({
                pathname: "/add-birthday",
                params: { circleId: circle.id, announce: "1" },
              }),
            )
          }
        />
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        style={({ pressed }) => [styles.cancel, pressed && styles.pressed]}
      >
        <AppText variant="bodyStrong" tone="muted">
          Cancel
        </AppText>
      </Pressable>
    </View>
  );
}

const OptionRow = ({
  title,
  subtitle,
  icon,
  tile,
  onPress,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  tile: string;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={`${title}. ${subtitle}`}
    onPress={onPress}
    style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
  >
    <View style={[styles.tile, { backgroundColor: tile }]}>{icon}</View>
    <View style={styles.optionText}>
      <AppText variant="bodyStrong">{title}</AppText>
      <AppText variant="small" tone="muted">
        {subtitle}
      </AppText>
    </View>
    <ChevronRightIcon size={14} colour={colours.muted} />
  </Pressable>
);

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: PAGE_PADDING,
    paddingTop: space.xxl,
    paddingBottom: space.xxxl,
    gap: space.lg,
  },
  heading: { gap: space.xs },
  options: { gap: space.sm },
  option: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: space.md,
    paddingVertical: space.md,
    borderRadius: 20,
    backgroundColor: colours.raised,
    borderWidth: 1,
    borderColor: colours.line,
  },
  optionPressed: { backgroundColor: colours.active },
  tile: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  optionText: { flex: 1, gap: 2 },
  cancel: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  pressed: { opacity: 0.6 },
});
