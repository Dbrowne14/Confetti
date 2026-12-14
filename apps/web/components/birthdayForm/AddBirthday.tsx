"use client";

import { useBirthdayForm } from "./BirthdayFormProvider";
import { NameField } from "./NameField";
import { BirthdayFields } from "./BirthdayFields";
import {
  BirthdayFormHeader,
  birthdayFormTitleId,
} from "./BirthdayFormHeader";
import { CircleOptions } from "./CircleOptions";
import { FormSection, fieldBase } from "@/components/ui/FormSection";
import { useState, useTransition } from "react";
import { Circle } from "@confetti/core/types";
import { addPerson } from "@/lib/actions/addPerson";
import { Banner } from "@/components/auth/Banner";

export const AddBirthday = ({ circles }: { circles: Circle[] }) => {
  const { closeBirthdayForm, initialCircleId, notifyAdded } = useBirthdayForm();
  const [selectedCircleId, setSelectedCircleId] = useState<number | null>(
    initialCircleId,
  );
  const [error, setError] = useState<string|null>(null);
  const [pending, startTransition] = useTransition();
  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      setError(null);
      const result = await addPerson(formData);
      if (!result.success) {
        setError(result.error);
        return;
      }
      closeBirthdayForm();
      const firstName = formData.get("firstName");
      notifyAdded({
        firstName: typeof firstName === "string" ? firstName : "",
        circleId: selectedCircleId,
      });
    });
  };
  return (
    <form
      aria-labelledby={birthdayFormTitleId}
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={handleSubmit}
    >
      <BirthdayFormHeader title="Add birthday" onClose={closeBirthdayForm}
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
          <NameField />
        </FormSection>
        <FormSection label="Birthday">
          <BirthdayFields />
        </FormSection>
        <FormSection label="Circle">
          <CircleOptions
            selectedCircleId={selectedCircleId}
            setSelectedCircleId={setSelectedCircleId}
            circles={circles}
          />
          <input type="hidden" name="circleId" value={selectedCircleId ?? ""} />
        </FormSection>
        <FormSection label="Gift notes">
          <label htmlFor="giftNotes" className="sr-only">
            Gift notes
          </label>
          <textarea
            id="giftNotes"
            name="giftNotes"
            maxLength={2000}
            placeholder="Gift ideas, things they’ve mentioned..."
            className={`${fieldBase} max-h-48 min-h-20 resize-y py-2.5`}
          />
        </FormSection>
      </fieldset>
    </form>
  );
};
