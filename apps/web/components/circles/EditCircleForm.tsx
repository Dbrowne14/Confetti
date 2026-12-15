"use client";
import { useState, useTransition } from "react";
import { Person } from "@confetti/core/types";
import { Circle } from "@confetti/core/types";
import {
  filterPeopleByCircle,
  formatPeopleCount,
} from "@confetti/core/circles";
import {
  DrawerBody,
  DrawerFooter,
  primaryButton,
} from "@/components/ui/Drawer";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Spinner } from "@/components/auth/Spinner";
import { CircleColour } from "./CircleColour";
import { CirclePeople } from "./CirclePeople";
import { deleteCircle } from "@/lib/actions/deleteCircle";
import { editCircle } from "@/lib/actions/editCircle";

export const EditCircleForm = ({
  circle,
  circles,
  people,
  closeCircle,
  onPickPeople,
  showToast,
}: {
  circle: Circle;
  circles: Circle[];
  people: Person[];
  closeCircle: () => void;
  onPickPeople: () => void;
  showToast: (message: string) => void;
}) => {
  const [error, setError] = useState<string | null>(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [pending, startTransition] = useTransition();
  const { name, id } = circle;
  const peopleInCircle = filterPeopleByCircle(people, id);

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      setError(null);
      const result = await editCircle(id, formData);
      if (!result.success) {
        setError(result.error);
        return;
      }
      closeCircle();
    });
  };

  const handleDelete = async () => {
    const result = await deleteCircle(id);
    return result.success ? null : result.error;
  };

  return (
    <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
      <DrawerBody>
        <div className="flex flex-col gap-1">
          <label htmlFor="edit-circle-name" className="sr-only">
            Circle name
          </label>
          <input
            id="edit-circle-name"
            name="name"
            required
            maxLength={40}
            autoComplete="off"
            readOnly={pending}
            aria-invalid={error ? true : undefined}
            className="rounded-lg font-serif text-3xl leading-tight font-semibold tracking-tight wrap-anywhere text-confetti-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink"
            defaultValue={name}
          />
          {error && <ErrorMessage message={error} />}
          <p className="text-sm text-confetti-muted">
            {formatPeopleCount(peopleInCircle.length)}
          </p>
        </div>
        <CircleColour circles={circles} editing={circle} key={id} />
        <CirclePeople
          people={peopleInCircle}
          circle={circle}
          onPickPeople={onPickPeople}
          showToast={showToast}
        />

        <div className="mt-auto border-t border-confetti-border pt-5">
          <button
            type="button"
            onClick={() => setIsConfirmingDelete(true)}
            disabled={pending}
            className="-mx-2 min-h-11 rounded-lg px-2 text-sm font-semibold text-confetti-danger transition-colors enabled:cursor-pointer enabled:hover:text-confetti-danger/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink disabled:cursor-not-allowed"
          >
            Delete circle
          </button>
        </div>
      </DrawerBody>
      <DrawerFooter>
        <button type="submit" className={`${primaryButton} gap-2`} disabled={pending}>
          {pending ? (
            <>
              <Spinner />
              Saving…
            </>
          ) : (
            "Save changes"
          )}
        </button>
      </DrawerFooter>
      <ConfirmDialog
        isOpen={isConfirmingDelete}
        onClose={() => setIsConfirmingDelete(false)}
        title={`Delete ${name}?`}
        confirmLabel="Delete circle"
        pendingLabel="Deleting…"
        onConfirm={handleDelete}
        onConfirmed={closeCircle}
      >
        <p className="text-confetti-muted">
          {peopleInCircle.length === 0
            ? "This circle has no one in it."
            : `${formatPeopleCount(peopleInCircle.length)} will move to Uncategorised. Their birthdays and gift notes are kept.`}
        </p>
      </ConfirmDialog>
    </form>
  );
};
