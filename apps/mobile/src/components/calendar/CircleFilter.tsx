import { ScrollView, StyleSheet } from "react-native";
import type { Circle } from "@confetti/core/types";
import { Pill } from "@/components/ui/Pill";
import { PAGE_PADDING, space } from "@/theme";

// "All" plus one pill per circle, scrolling sideways when they don't fit.
export const CircleFilter = ({
  circles,
  selectedCircleId,
  onSelect,
}: {
  circles: Circle[];
  selectedCircleId: number | null; // null = All
  onSelect: (circleId: number | null) => void;
}) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    style={styles.scroll}
    contentContainerStyle={styles.row}
    accessibilityLabel="Filter birthdays by circle"
  >
    <Pill label="All" isSelected={selectedCircleId === null} onPress={() => onSelect(null)} />
    {circles.map((circle) => (
      <Pill
        key={circle.id}
        label={circle.name}
        colour={circle.colour}
        isSelected={selectedCircleId === circle.id}
        onPress={() => onSelect(circle.id)}
      />
    ))}
  </ScrollView>
);

const styles = StyleSheet.create({
  // Bleeds to the screen edges so pills scroll under them.
  scroll: { marginHorizontal: -PAGE_PADDING, flexGrow: 0 },
  row: { paddingHorizontal: PAGE_PADDING, paddingVertical: space.xs, gap: space.sm },
});
