"use client";

import { useEffect } from "react";
import Link from "next/link";
import { buttonStyles } from "@/components/auth/authStyles";

// Shown by the error boundaries (app/error.tsx, app/(app)/error.tsx).
// Server errors arrive with a generic message and a digest that matches the
// server log; the raw message is never shown.
export const ErrorState = ({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) => {
  useEffect(() => {
    console.error("Unhandled error", error.digest ?? error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <h1 className="font-serif text-3xl leading-tight font-semibold tracking-tight text-confetti-ink">
        Something went wrong
      </h1>
      <p className="text-[15px] text-confetti-muted">
        We couldn’t load this just now. Check your connection and try again.
      </p>
      <div className="mt-2 flex w-full flex-col gap-1.5">
        <button type="button" onClick={retry} className={buttonStyles.primary}>
          Try again
        </button>
        <Link href="/" className={buttonStyles.ghost}>
          Go to Calendar
        </Link>
      </div>
      {error.digest && (
        <p className="text-xs text-confetti-muted">Reference: {error.digest}</p>
      )}
    </main>
  );
};
