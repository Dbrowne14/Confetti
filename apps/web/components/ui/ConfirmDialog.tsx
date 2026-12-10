"use client";

import { ReactNode, useId, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { ResponsiveDialog } from "./ResponsiveDialog";
import { DialogHeader } from "@/components/account/DialogHeader";
import { Banner } from "@/components/auth/Banner";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { buttonStyles } from "@/components/auth/authStyles";

type ConfirmDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  pendingLabel: string;
  // Runs the action; returns an error message to show, or null on success.
  onConfirm: () => Promise<string | null>;
  // Called after a successful confirm (the dialog has already closed).
  onConfirmed?: () => void;
};

// "Are you sure?" for destructive actions: a bottom sheet on phones, a modal
// on desktop. Rendered into <body> so it sits above drawers (whose transforms
// would otherwise trap a fixed-position child). Can't be dismissed while the
// action runs.
export const ConfirmDialog = ({
  isOpen,
  onClose,
  title,
  children,
  confirmLabel,
  pendingLabel,
  onConfirm,
  onConfirmed,
}: ConfirmDialogProps) => {
  const titleId = useId();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Only mount (and portal) once it has been opened: never on the server.
  const [hasOpened, setHasOpened] = useState(false);
  if (isOpen && !hasOpened) setHasOpened(true);
  if (!hasOpened) return null;

  const close = () => {
    if (pending) return;
    setError(null);
    onClose();
  };

  const confirm = () =>
    startTransition(async () => {
      setError(null);
      const message = await onConfirm();
      if (message) {
        setError(message);
        return;
      }
      onClose();
      onConfirmed?.();
    });

  return createPortal(
    <ResponsiveDialog
      isOpen={isOpen}
      onClose={close}
      labelledBy={titleId}
      mobile="sheet"
      dismissable={!pending}
    >
      <div className="flex flex-col gap-5 overflow-y-auto px-6 pt-4 pb-6 lg:p-7">
        <DialogHeader id={titleId} title={title} onClose={close} canClose={!pending} />
        <div className="flex flex-col gap-2 text-[15px] text-confetti-ink">
          {children}
        </div>
        {error && <Banner tone="error">{error}</Banner>}
        <div className="flex flex-col gap-1.5">
          <SubmitButton
            type="button"
            variant="danger"
            pending={pending}
            pendingLabel={pendingLabel}
            onClick={confirm}
          >
            {confirmLabel}
          </SubmitButton>
          <button
            type="button"
            onClick={close}
            disabled={pending}
            className={buttonStyles.ghost}
          >
            Cancel
          </button>
        </div>
      </div>
    </ResponsiveDialog>,
    document.body,
  );
};
