import { formatPeopleCount } from "@confetti/core/circles";
import { PeopleList } from "@/components/circles/PeopleList";
import { AppText } from "@/components/ui/AppText";
import { FormSection } from "@/components/ui/FormSection";
import { Screen } from "@/components/ui/Screen";
import { useData } from "@/data/DataProvider";
import { usePullToRefresh } from "@/data/usePullToRefresh";

// People with no circle. Open someone and tap Edit to give them a circle.
export default function UncategorisedScreen() {
  const { people } = useData();
  const uncategorised = people.filter((person) => person.circleId === null);
  return (
    <Screen variant="stack" refreshControl={usePullToRefresh()}>
      <AppText variant="body" tone="muted">
        {formatPeopleCount(uncategorised.length)} not in a circle yet. Open someone and tap Edit to
        choose their circle.
      </AppText>
      <FormSection label="People">
        <PeopleList people={uncategorised} circle={undefined} emptyMessage="Everyone is in a circle." />
      </FormSection>
    </Screen>
  );
}
