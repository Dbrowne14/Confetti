import { getUpcomingBirthdays } from "@confetti/core/birthdays";
import type { Circle, Person } from "@confetti/core/types";
import type { BirthdayDetail } from "@/components/birthday/BirthdayRow";
import { UpcomingBirthdayRow } from "@/components/birthday/UpcomingBirthdayRow";
import { AppText } from "@/components/ui/AppText";
import { useData } from "@/data/DataProvider";

// A circle's (or Uncategorised) people, soonest birthday first.
export const PeopleList = ({
  people,
  circle,
  emptyMessage,
  detail,
  beforeOpen,
}: {
  people: Person[];
  circle: Circle | undefined;
  emptyMessage: string;
  detail?: BirthdayDetail;
  beforeOpen?: () => void;
}) => {
  const { today } = useData();
  const upcoming = getUpcomingBirthdays(people, today);
  if (upcoming.length === 0) {
    return (
      <AppText variant="body" tone="muted">
        {emptyMessage}
      </AppText>
    );
  }
  return upcoming.map((birthday) => (
    <UpcomingBirthdayRow
      key={birthday.person.id}
      birthday={birthday}
      circle={circle}
      today={today}
      detail={detail}
      beforeOpen={beforeOpen}
    />
  ));
};
