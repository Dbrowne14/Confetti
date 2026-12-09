import { ReactNode } from "react";
import { ConfettiScatter } from "./ConfettiScatter";
import { BackLink } from "./BackLink";

// Shell for every logged-out screen. On a phone the card's cream surface
// fills the screen (no card in a card) with the foot link pinned to the
// bottom; from sm up it becomes the existing 420px card centred on the page.
// The back button is phone-only: on desktop the foot link takes over.
export const AuthScreen = ({
  back,
  footer,
  children,
}: {
  back?: { href: string; label: string };
  footer?: ReactNode;
  children: ReactNode;
}) => (
  <main className="flex flex-1 flex-col bg-confetti-surface sm:items-center sm:justify-center sm:bg-confetti-bg sm:px-6 sm:py-16">
    <div className="relative flex w-full flex-1 flex-col px-6 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:max-w-105 sm:flex-none sm:p-0">
      <ConfettiScatter />
      <div className="relative flex flex-1 flex-col sm:rounded-[28px] sm:border sm:border-confetti-border sm:bg-confetti-surface sm:px-10 sm:pt-10 sm:pb-7 sm:shadow-[0_22px_48px_rgb(59_36_25/0.08)]">
        {back ? (
          <div className="mb-3 sm:hidden">
            <BackLink href={back.href} label={back.label} />
          </div>
        ) : (
          // Keeps the heading clear of the status bar on screens without Back.
          <div aria-hidden className="h-10 sm:hidden" />
        )}
        <div className="flex flex-col">{children}</div>
        {footer && <div className="mt-auto pt-8 sm:mt-0 sm:pt-6">{footer}</div>}
      </div>
    </div>
  </main>
);
