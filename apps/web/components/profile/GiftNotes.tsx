"use client";

import { useState, useTransition } from "react";
import { updateGiftNotes } from "@/lib/actions/updateGiftNotes";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Spinner } from "@/components/auth/Spinner";

const MAX_LENGTH = 2000;

// The profile is the home for a person's gift ideas: notes are edited here,
// saved with their own action, and this section is where structured gift
// ideas and suggestions can grow later.
// Keyed by person id by the parent, so switching person starts fresh.
export const GiftNotes = ({
  personId,
  firstName,
  savedNotes,
}: {
  personId: number;
  firstName: string;
  savedNotes: string | null;
}) => {
  const [notes, setNotes] = useState(savedNotes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [pending, startTransition] = useTransition();
  const isDirty = notes.trim() !== (savedNotes ?? "");

  const save = () =>
    startTransition(async () => {
      setError(null);
      const result = await updateGiftNotes(personId, notes);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setNotes((current) => current.trim());
      setJustSaved(true);
    });

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={`gift-notes-${personId}`} className="sr-only">
        Gift notes for {firstName}
      </label>
      <textarea
        id={`gift-notes-${personId}`}
        value={notes}
        onChange={(event) => {
          setNotes(event.target.value);
          setJustSaved(false);
        }}
        readOnly={pending}
        maxLength={MAX_LENGTH}
        placeholder="Gift ideas, things they’ve mentioned..."
        aria-invalid={error ? true : undefined}
        className="max-h-60 min-h-24 w-full resize-y rounded-xl border border-confetti-border bg-confetti-surface px-3 py-2.5 text-base text-confetti-ink placeholder:text-confetti-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-confetti-ink sm:text-sm"
      />
      {error && <ErrorMessage message={error} />}
      <div className="flex min-h-9 items-center justify-end gap-3">
        <p role="status" className="text-xs text-confetti-muted">
          {justSaved && !isDirty ? "Saved" : ""}
        </p>
        {(isDirty || pending) && (
          <>
            <button
              type="button"
              onClick={() => {
                setNotes(savedNotes ?? "");
                setError(null);
              }}
              disabled={pending}
              className="min-h-9 rounded-lg px-3 text-xs font-semibold text-confetti-muted hover:text-confetti-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink disabled:opacity-50"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={save}
              disabled={pending}
              className="flex min-h-9 items-center gap-2 rounded-lg bg-confetti-ink px-4 text-xs font-semibold text-confetti-surface shadow-pill transition-colors hover:bg-confetti-ink/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink disabled:opacity-90"
            >
              {pending ? (
                <>
                  <Spinner />
                  Saving…
                </>
              ) : (
                "Save notes"
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
};
