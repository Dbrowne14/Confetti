"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { Circle } from "@confetti/core/types";
import { Person } from "@confetti/core/types";
import type { ReminderSchedule } from "@confetti/core/reminders";
import { getNextBirthdayDate } from "@confetti/core/birthdays";
import { ReminderOptions } from "@/components/ui/ReminderOptions";
import { ProfileHeader } from "./ProfileHeader";
import { useProfile } from "./ProfileProvider";
import { ProfileIdentity } from "./ProfileIdentity";
import { ProfileBirthdayDetails } from "./ProfileBirthdayDetails";
import { deletePerson } from "@/lib/actions/deletePerson";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { GiftNotes } from "./GiftNotes";
import { useToday } from "@/components/layout/TodayProvider";

export const Profile = ({
  circles,
  people,
  schedule,
}: {
  circles: Circle[];
  people: Person[];
  // The default reminder schedule, for the profile's reminder switches.
  schedule: ReminderSchedule;
}) => {
  const { isProfileOpen, personId, closeProfile } = useProfile();
  const panelRef = useRef<HTMLDivElement>(null);
  const person = people.find((person) => person.id === personId);

  // While open: move focus into the drawer and stop the page behind it
  // scrolling. On close, focus goes back to whatever opened it, so a sheet
  // underneath (e.g. the selected day) still receives Escape.
  useEffect(() => {
    if (!isProfileOpen) return;
    const previouslyFocused = document.activeElement;
    panelRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [isProfileOpen]);

  useEffect(() => {
    if (!isProfileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeProfile();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isProfileOpen, closeProfile]);

  // The backdrop and drawer stay mounted so both the open and close
  // transitions can play; `invisible` + `inert` keep the closed drawer out of
  // the tab order and accessibility tree.
  return (
    <>
      <div
        aria-hidden
        onClick={closeProfile}
        className={`fixed inset-0 z-50 bg-confetti-ink/30 transition-opacity duration-300 ease-out motion-reduce:transition-none ${
          isProfileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-name"
        tabIndex={-1}
        inert={!isProfileOpen}
        className={`fixed inset-y-0 right-0 z-50 flex h-dvh w-full flex-col bg-confetti-bg shadow-raised outline-none duration-300 ease-out motion-reduce:transition-none sm:w-104 sm:border-l sm:border-confetti-border ${
          // Visibility only transitions on close, so the drawer is visible (and
          // focusable) immediately on open but stays visible while sliding out.
          isProfileOpen
            ? "visible translate-x-0 transition-[translate]"
            : "invisible translate-x-full transition-[translate,visibility]"
        }`}
      >
        {person && (
          <ProfileContent
            person={person}
            circles={circles}
            schedule={schedule}
            closeProfile={closeProfile}
          />
        )}
      </div>
    </>
  );
};

const ProfileContent = ({
  person,
  circles,
  schedule,
  closeProfile,
}: {
  person: Person;
  circles: Circle[];
  schedule: ReminderSchedule;
  closeProfile: () => void;
}) => {
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const today = useToday();
  const next = getNextBirthdayDate(person, today);
  const fullName = [person.firstName, person.surname].filter(Boolean).join(" ");

  const handleDelete = async () => {
    const result = await deletePerson(person.id);
    return result.success ? null : result.error;
  };

  return (
    <>
      <ProfileHeader person={person} />
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-5 pt-1 pb-10">
        <ProfileIdentity person={person} circles={circles} />
        <ProfileBirthdayDetails next={next} today={today} person={person} />

        <ProfileSection label="Reminders">
          <ReminderOptions key={person.id} person={person} schedule={schedule} />
        </ProfileSection>

        <ProfileSection label="Gift notes">
          <GiftNotes
            key={person.id}
            personId={person.id}
            firstName={person.firstName}
            savedNotes={person.giftNotes}
          />
        </ProfileSection>

        <button
          type="button"
          className="-mx-2 min-h-11 self-start rounded-lg px-2 text-sm font-semibold text-confetti-danger transition-colors hover:text-confetti-danger/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink"
          onClick={() => setIsConfirmingDelete(true)}
        >
          Delete {person.firstName}
        </button>
      </div>
      <ConfirmDialog
        isOpen={isConfirmingDelete}
        onClose={() => setIsConfirmingDelete(false)}
        title={`Delete ${fullName}?`}
        confirmLabel="Delete birthday"
        pendingLabel="Deleting…"
        onConfirm={handleDelete}
        onConfirmed={closeProfile}
      >
        <p className="text-confetti-muted">
          Their birthday{person.giftNotes ? " and gift notes" : ""} will be
          removed from Confetti. This can’t be undone.
        </p>
      </ConfirmDialog>
    </>
  );
};

const ProfileSection = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <section className="flex flex-col gap-2">
    <h3 className="text-[10px] font-semibold tracking-[0.12em] text-confetti-muted uppercase">
      {label}
    </h3>
    {children}
  </section>
);
