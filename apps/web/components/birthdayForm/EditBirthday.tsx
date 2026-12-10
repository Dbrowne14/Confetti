"use client";

import { useBirthdayForm } from "./BirthdayFormProvider";
import { NameField } from "./NameField";
import { BirthdayFields } from "./BirthdayFields";
import {
  BirthdayFormHeader,
  birthdayFormTitleId,
} from "./BirthdayFormHeader";
import { CircleOptions } from "./CircleOptions";
import { ReminderOptions } from "@/components/ui/ReminderOptions";
import { FormSection } from "@/components/ui/FormSection";
import { useState, useTransition } from "react";
import { Circle } from "@confetti/core/types";
import { Person } from "@confetti/core/types";
import { editPerson } from "@/lib/actions/editPerson";
import { Banner } from "@/components/auth/Banner";

export const EditBirthday = ({
  circles,
  person,
}: {
  circles: Circle[];
  person: Person;
}) => {
  const {
    id,
    firstName,
    surname,
    birthDay,
    birthMonth,
    birthYear,
    circleId,
  } = person;
  const { closeBirthdayForm } = useBirthdayForm();
  const [selectedCircleId, setSelectedCircleId] = useState<number | null>(
    circleId ?? null,
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      setError(null);
      const result = await editPerson(id, formData);
      if (!result.success) {
        setError(result.error);
        return;
      }
      closeBirthdayForm();
    });
  };
  return (
    <form
      aria-labelledby={birthdayFormTitleId}
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={handleSubmit}
    >
      <BirthdayFormHeader title="Edit birthday" onClose={closeBirthdayForm}
        pending={pending}
      />
      {/* Above the scrolling fields so it's seen without scrolling. */}
      {error && (
        <div className="shrink-0 px-5 pt-4">
          <Banner tone="error">{error}</Banner>
        </div>
      )}
      <fieldset
        disabled={pending}
        className="flex min-h-0 min-w-0 flex-col gap-5 overflow-y-auto px-5 pt-5 pb-8"
      >
        <FormSection label="Name">
          <NameField firstNameDefault={firstName} surnameDefault={surname} />
        </FormSection>
        <FormSection label="Birthday">
          <BirthdayFields
            birthDayDefault={birthDay}
            birthMonthDefault={birthMonth}
            birthYearDefault={birthYear}
          />
        </FormSection>
        <FormSection label="Circle">
          <CircleOptions
            selectedCircleId={selectedCircleId}
            setSelectedCircleId={setSelectedCircleId}
            circles={circles}
          />
          <input type="hidden" name="circleId" value={selectedCircleId ?? ""} />
        </FormSection>
        <FormSection label="Reminders">
          <ReminderOptions />
        </FormSection>
      </fieldset>
    </form>
  );
};
