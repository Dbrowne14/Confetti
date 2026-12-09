"use client";

import { KeyboardEvent, ReactNode, useEffect, useRef } from "react";
import { BottomSheet } from "./BottomSheet";
import { useIsDesktop } from "@/lib/hooks/useIsDesktop";

const focusableSelector =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type ResponsiveDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  labelledBy: string;
  // How it appears below lg: a bottom sheet, or a full-screen pushed screen.
  mobile: "sheet" | "screen";
  // False while a request runs, so Escape, the backdrop and Cancel do nothing.
  dismissable?: boolean;
  children: ReactNode;
};

// Mobile-first dialog: a bottom sheet (or pushed screen) on phones and a
// centred modal from lg up. Same content in both.
export const ResponsiveDialog = ({
  isOpen,
  onClose,
  labelledBy,
  mobile,
  dismissable = true,
  children,
}: ResponsiveDialogProps) => {
  const isDesktop = useIsDesktop();
  const close = () => {
    if (dismissable) onClose();
  };

  if (!isDesktop && mobile === "sheet") {
    return (
      <BottomSheet
        isOpen={isOpen}
        onClose={close}
        labelledBy={labelledBy}
        layer="dialog"
        background="surface"
        showHandle
      >
        {children}
      </BottomSheet>
    );
  }

  if (!isOpen) return null;
  return (
    <ModalPanel
      onClose={close}
      labelledBy={labelledBy}
      variant={isDesktop ? "modal" : "screen"}
    >
      {children}
    </ModalPanel>
  );
};

const ModalPanel = ({
  onClose,
  labelledBy,
  variant,
  children,
}: {
  onClose: () => void;
  labelledBy: string;
  variant: "modal" | "screen";
  children: ReactNode;
}) => {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    panelRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, []);

  // Same Escape and Tab-wrapping behaviour as BottomSheet.
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable =
      panelRef.current?.querySelectorAll<HTMLElement>(focusableSelector);
    if (!focusable || focusable.length === 0) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === panelRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const dialogProps = {
    ref: panelRef,
    role: "dialog",
    "aria-modal": true,
    "aria-labelledby": labelledBy,
    tabIndex: -1,
    onKeyDown: handleKeyDown,
  } as const;

  if (variant === "screen") {
    return (
      <div
        {...dialogProps}
        className="fixed inset-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-confetti-bg pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] outline-none motion-safe:animate-[slide-in-right_250ms_ease-out]"
      >
        {children}
      </div>
    );
  }

  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className="fixed inset-0 z-50 bg-confetti-ink/30 motion-safe:animate-[fade-in_200ms_ease-out]"
      />
      <div
        {...dialogProps}
        className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[min(28.75rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-3xl border border-confetti-border bg-confetti-surface shadow-raised outline-none"
      >
        {children}
      </div>
    </>
  );
};
