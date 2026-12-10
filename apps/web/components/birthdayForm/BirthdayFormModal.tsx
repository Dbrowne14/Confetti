"use client";

import { useBirthdayForm } from "./BirthdayFormProvider";
import { AddBirthday } from "./AddBirthday";
import { birthdayFormTitleId } from "./BirthdayFormHeader";
import { Circle } from "@confetti/core/types";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { useIsDesktop } from "@/lib/hooks/useIsDesktop";
import { Person } from "@confetti/core/types";
import { EditBirthday } from "./EditBirthday";
import { DesktopFormDialog } from "./DesktopFormDialog";

// One form, two presentations: a centred modal on desktop, and a near
// full-height sheet that slides up from the bottom on mobile.
export const BirthdayFormModal = ({
  circles,
  people,
}: {
  circles: Circle[];
  people: Person[];
}) => {
  const { isOpen, closeBirthdayForm, editingPersonId } = useBirthdayForm();
  const isDesktop = useIsDesktop();

  const editingPerson = people.find((person) => person.id === editingPersonId);

  const content = editingPerson ? (
    <EditBirthday person={editingPerson} circles={circles} />
  ) : (
    <AddBirthday circles={circles} />
  );

  if (isDesktop) {
    if (!isOpen) return null;

    return (
      <DesktopFormDialog
        onClose={closeBirthdayForm}
        labelledBy={birthdayFormTitleId}
      >
        {content}
      </DesktopFormDialog>
    );
  }

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={closeBirthdayForm}
      labelledBy={birthdayFormTitleId}
      layer="dialog"
      size="full"
    >
      {content}
    </BottomSheet>
  );
};
