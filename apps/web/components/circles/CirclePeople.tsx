"use client";
import { useState } from "react";
import { formatPersonAdded } from "@confetti/core/addPeople";
import { Person } from "@confetti/core/types";
import { Circle } from "@confetti/core/types";
import { getDaysUntil } from "@confetti/core/dates";
import { getUpcomingBirthdays } from "@confetti/core/birthdays";
import { UpcomingBirthdayRow } from "@/components/birthday/UpcomingBirthdayRow";
import { FormSection } from "@/components/ui/FormSection";
import { useBirthdayForm } from "../birthdayForm/BirthdayFormProvider";
import { useToday } from "@/components/layout/TodayProvider";
import { AddPeopleChoice } from "./AddPeopleChoice";

// The people in an existing circle, and "Add people": from your birthdays
// (the tickable list) or a new birthday with this circle chosen.
export const CirclePeople = ({
  people,
  circle,
  onPickPeople,
  showToast,
}: {
  people: Person[];
  circle: Circle;
  onPickPeople: () => void;
  showToast: (message: string) => void;
}) => {
  const { openAddBirthday } = useBirthdayForm();
  const [isChoosing, setIsChoosing] = useState(false);
  const openChoice = () => setIsChoosing(true);

  const newBirthday = () => {
    setIsChoosing(false);
    openAddBirthday({
      circleId: circle.id,
      // Confirm only if it was saved in this circle (the chip can change).
      onAdded: ({ firstName, circleId }) => {
        if (circleId === circle.id) showToast(formatPersonAdded(firstName, circle));
      },
    });
  };

  return (
    <FormSection
      label="People"
      action={
        people.length > 0 && (
          <button
            type="button"
            onClick={openChoice}
            className="-my-3 flex min-h-11 cursor-pointer items-center gap-1 rounded-lg text-sm font-bold text-confetti-coral hover:text-confetti-coral/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink"
          >
            <span aria-hidden>+</span> Add people
          </button>
        )
      }
    >
      {people.length > 0 ? (
        <PeopleBirthdayList people={people} circle={circle} emptyMessage="" />
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-[20px] border border-dashed border-confetti-ink/25 px-5 py-7 text-center">
          <p className="font-serif text-[22px] leading-tight font-semibold text-confetti-ink">
            No one in {circle.name} yet
          </p>
          <p className="mb-1 text-sm text-confetti-muted">
            Add people already in Confetti, or someone new.
          </p>
          <button
            type="button"
            onClick={openChoice}
            className="flex h-13 cursor-pointer items-center gap-1.5 rounded-full bg-confetti-ink px-6 text-base font-bold text-confetti-surface shadow-pill transition-colors hover:bg-confetti-ink/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink"
          >
            <span aria-hidden>+</span> Add people
          </button>
        </div>
      )}
      <AddPeopleChoice
        circle={circle}
        isOpen={isChoosing}
        onClose={() => setIsChoosing(false)}
        onPickExisting={() => {
          setIsChoosing(false);
          onPickPeople();
        }}
        onNewBirthday={newBirthday}
      />
    </FormSection>
  );
};

// Each person's row, soonest birthday first. Shared by a circle's drawer and
// the Uncategorised drawer, where `circle` is undefined.
export const PeopleBirthdayList = ({
  people,
  circle,
  emptyMessage,
}: {
  people: Person[];
  circle: Circle | undefined;
  emptyMessage: string;
}) => {
  const today = useToday();
  const upComingBirthdays = getUpcomingBirthdays(people, today);

  if (upComingBirthdays.length === 0) {
    return <p className="text-sm text-confetti-muted">{emptyMessage}</p>;
  }

  return upComingBirthdays.map((birthday) => (
    <UpcomingBirthdayRow
      birthday={birthday}
      circle={circle}
      daysAway={getDaysUntil(birthday.date, today)}
      key={birthday.person.id}
    />
  ));
};
