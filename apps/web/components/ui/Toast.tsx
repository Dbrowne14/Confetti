"use client";

import { useEffect } from "react";

const DURATION_MS = 3000;

// Ink pill with a green dot. Top of the screen on phones, bottom-centre on web.
// Keyed by the caller so a repeat message restarts the timer.
export const Toast = ({
  message,
  onDone,
}: {
  message: string;
  onDone: () => void;
}) => {
  useEffect(() => {
    const timer = window.setTimeout(onDone, DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-60 flex justify-center px-4 lg:top-auto lg:bottom-6"
    >
      <p className="flex items-center gap-2.5 rounded-full bg-confetti-ink px-4.5 py-2.5 text-sm font-semibold text-confetti-surface shadow-raised motion-safe:animate-[toast-in_200ms_ease-out]">
        <span aria-hidden className="size-2 rounded-full bg-circle-green" />
        {message}
      </p>
    </div>
  );
};
