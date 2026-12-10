import { Spinner } from "@/components/auth/Spinner";

export const birthdayFormTitleId = "birthday-form-title";

export const BirthdayFormHeader = ({
  title,
  onClose,
  pending = false,
}: {
  title: string;
  onClose: () => void;
  // While saving: Save shows a spinner and both buttons are locked.
  pending?: boolean;
}) => {
  return (
    <div className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-confetti-border px-5 py-3">
      {/* Padding widens the tap target; the negative margin keeps the text aligned. */}
      <button
        type="button"
        onClick={onClose}
        disabled={pending}
        className="-mx-2 min-h-11 justify-self-start rounded-lg px-2 py-2 text-sm text-confetti-muted transition-colors hover:text-confetti-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink disabled:cursor-not-allowed disabled:opacity-50"
      >
        Cancel
      </button>
      <h2
        id={birthdayFormTitleId}
        className="font-serif text-lg font-medium text-confetti-ink"
      >
        {title}
      </h2>
      <button
        type="submit"
        disabled={pending}
        aria-disabled={pending}
        className="flex min-h-9 items-center gap-2 justify-self-end rounded-lg bg-confetti-ink px-4 py-1.5 text-sm font-semibold text-confetti-surface shadow-pill transition-colors hover:bg-confetti-ink/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink disabled:cursor-not-allowed disabled:opacity-90"
      >
        {pending ? (
          <>
            <Spinner />
            <span>Saving…</span>
          </>
        ) : (
          "Save"
        )}
      </button>
    </div>
  );
};
