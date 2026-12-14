"use client";

import { ReactNode, useId, useState } from "react";
import { createPortal } from "react-dom";
import type { Circle } from "@confetti/core/types";
import { DialogHeader } from "@/components/account/DialogHeader";
import { buttonStyles } from "@/components/auth/authStyles";
import { ResponsiveDialog } from "@/components/ui/ResponsiveDialog";

// "Add people to Uni": the two ways to fill a circle. A bottom sheet on
// phones, a modal on desktop; rendered into <body> so it sits above the
// circle's drawer.
export const AddPeopleChoice = ({
  circle,
  isOpen,
  onClose,
  onPickExisting,
  onNewBirthday,
}: {
  circle: Circle;
  isOpen: boolean;
  onClose: () => void;
  onPickExisting: () => void;
  onNewBirthday: () => void;
}) => {
  const titleId = useId();
  // Only mount (and portal) once it has been opened: never on the server.
  const [hasOpened, setHasOpened] = useState(false);
  if (isOpen && !hasOpened) setHasOpened(true);
  if (!hasOpened) return null;

  return createPortal(
    <ResponsiveDialog isOpen={isOpen} onClose={onClose} labelledBy={titleId} mobile="sheet">
      <div className="flex flex-col gap-5 overflow-y-auto px-6 pt-4 pb-6 lg:p-7">
        <div className="flex flex-col gap-1">
          <DialogHeader id={titleId} title={`Add people to ${circle.name}`} onClose={onClose} />
          <p className="text-sm text-confetti-muted">Each person belongs to one circle.</p>
        </div>
        <div className="flex flex-col gap-2">
          <OptionButton
            title="Add from your birthdays"
            subtitle="Pick people already in Confetti"
            tileClass="bg-confetti-neutral"
            icon={<PersonCheckIcon />}
            onClick={onPickExisting}
          />
          <OptionButton
            title="New birthday"
            subtitle="Someone who isn’t in Confetti yet"
            tileClass="bg-confetti-coral"
            icon={<span className="text-xl leading-none font-semibold">+</span>}
            onClick={onNewBirthday}
          />
        </div>
        <button type="button" onClick={onClose} className={buttonStyles.ghost}>
          Cancel
        </button>
      </div>
    </ResponsiveDialog>,
    document.body,
  );
};

const OptionButton = ({
  title,
  subtitle,
  tileClass,
  icon,
  onClick,
}: {
  title: string;
  subtitle: string;
  tileClass: string;
  icon: ReactNode;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="flex min-h-19 w-full cursor-pointer items-center gap-3 rounded-[20px] border border-confetti-line bg-confetti-raised px-3 py-3 text-left transition-colors hover:bg-confetti-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink"
  >
    <span
      aria-hidden
      className={`flex size-11 shrink-0 items-center justify-center rounded-xl text-confetti-ink ${tileClass}`}
    >
      {icon}
    </span>
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="text-[15px] font-semibold text-confetti-ink">{title}</span>
      <span className="text-sm text-confetti-muted">{subtitle}</span>
    </span>
    <svg
      aria-hidden
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 text-confetti-muted"
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  </button>
);

const PersonCheckIcon = () => (
  <svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="6" cy="5.5" r="2.75" />
    <path d="M1 14.5a5 5 0 0 1 9.2-2.7" />
    <path d="M10.5 11.5l1.6 1.6 3-3.2" />
  </svg>
);
