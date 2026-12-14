"use client";
import { sectionLabelClass } from "@/components/ui/sectionLabel";
import { FormSection, fieldBase } from "@/components/ui/FormSection";
import { CircleColour } from "./CircleColour";
import {
  Drawer,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  primaryButton,
} from "@/components/ui/Drawer";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { addCircle } from "@/lib/actions/addCircle";
import { useState, useTransition } from "react";
import { Spinner } from "@/components/auth/Spinner";
import type { Circle } from "@confetti/core/types";

// New circle, step 1 of 2: name and colour. Once it's created, step 2 (the
// "Add to {name}" list) replaces this in the drawer.
export const NewCircle = ({
  circles,
  closeCircle,
  onCreated,
}: {
  circles: Circle[];
  closeCircle: () => void;
  onCreated: (circleId: number) => void;
}) => {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      setError(null);
      const result = await addCircle(formData);
      if (!result.success) {
        setError(result.error);
        return;
      }
      onCreated(result.id);
    });
  };
  return (
    <Drawer closeDrawer={closeCircle} ariaLabel="New circle">
      <DrawerHeader onClose={closeCircle} closeLabel="Close new circle" />
      <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
        <DrawerBody>
          <div className="flex flex-col gap-1">
            <p className={sectionLabelClass}>
              Step 1 of 2
            </p>
            <DrawerTitle title="Name and colour" />
          </div>
          <FormSection label="Name">
            <label htmlFor="circle-name" className="sr-only">
              Circle name
            </label>
            <input
              id="circle-name"
              name="name"
              type="text"
              required
              maxLength={40}
              autoComplete="off"
              readOnly={pending}
              aria-invalid={error ? true : undefined}
              placeholder="e.g. University friends"
              className={`${fieldBase} h-11`}
            />
            {error && <ErrorMessage message={error} />}
          </FormSection>
          <CircleColour circles={circles} />
        </DrawerBody>
        <DrawerFooter>
          <button
            type="submit"
            className={`${primaryButton} gap-2`}
            disabled={pending}
          >
            {pending ? (
              <>
                <Spinner />
                Creating…
              </>
            ) : (
              "Next: add people"
            )}
          </button>
        </DrawerFooter>
      </form>
    </Drawer>
  );
};
