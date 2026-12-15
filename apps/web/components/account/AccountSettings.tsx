"use client";

import { useCallback, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { logOut } from "@/lib/actions/auth/logOut";
import { getAccountInitials } from "@confetti/core/account";
import { TimeZoneGroup } from "@confetti/core/timeZones";
import { BackChevron, backButtonClass } from "@/components/auth/BackLink";
import { FormSubmitButton } from "@/components/auth/FormSubmitButton";
import { ResponsiveDialog } from "@/components/ui/ResponsiveDialog";
import { Toast } from "@/components/ui/Toast";
import { Avatar } from "./Avatar";
import { SettingsGroup, SettingsRow, SettingsStaticRow } from "./SettingsGroup";
import { NamePanel, namePanelTitleId } from "./NamePanel";
import { TimeZonePanel, timeZonePanelTitleId } from "./TimeZonePanel";
import { ChangePasswordPanel, changePasswordTitleId } from "./ChangePasswordPanel";
import { DeleteAccountPanel, deleteAccountTitleId } from "./DeleteAccountPanel";
import { BirthdayPanel, birthdayPanelTitleId } from "./BirthdayPanel";
import { LogoMark } from "@/components/ownBirthday/LogoMark";
import { formatOwnBirthdaySetting, type OwnBirthday } from "@confetti/core/ownBirthday";

const panels = ["name", "birthday", "timezone", "password", "delete"] as const;
type Panel = (typeof panels)[number];

export type AccountSettingsProps = {
  email: string;
  emailVerified: boolean;
  displayName: string | null;
  ownBirthday: OwnBirthday | null;
  timeZone: string;
  timeZoneLabel: string;
  timeZoneGroups: TimeZoneGroup[];
  birthdayCount: number;
  circleCount: number;
  deletionEnabled: boolean;
};

export const AccountSettings = ({
  email,
  emailVerified,
  displayName,
  ownBirthday,
  timeZone,
  timeZoneLabel,
  timeZoneGroups,
  birthdayCount,
  circleCount,
  deletionEnabled,
}: AccountSettingsProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // The open panel lives in the URL (?panel=password) so the browser's back
  // button closes it and a panel can be linked to.
  const requested = searchParams.get("panel");
  const panel = panels.find((p) => p === requested) ?? null;
  const openedHere = useRef(false);

  const [toast, setToast] = useState<{ message: string; key: number } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const open = (next: Panel) => {
    openedHere.current = true;
    router.push(`${pathname}?panel=${next}`, { scroll: false });
  };

  const close = useCallback(() => {
    if (openedHere.current) {
      openedHere.current = false;
      router.back();
    } else {
      router.replace(pathname, { scroll: false });
    }
  }, [router, pathname]);

  const handleSaved = useCallback(
    (message: string) => {
      close();
      setToast({ message, key: Date.now() });
    },
    [close],
  );

  const goBack = () => {
    // Back to wherever Account was opened from; Calendar on a fresh tab.
    if (window.history.length > 1) router.back();
    else router.push("/");
  };

  const name = displayName ?? "";
  const initials = getAccountInitials(displayName, email);

  return (
    <main className="mx-auto flex w-full max-w-140 flex-col gap-7 px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-10 lg:px-0 lg:pt-12 lg:pb-16">
      {/* Phone: pushed-screen bar. Desktop: page title. */}
      <div className="grid grid-cols-[2.75rem_1fr_2.75rem] items-center lg:hidden">
        <button type="button" onClick={goBack} aria-label="Back" className={backButtonClass}>
          <BackChevron />
        </button>
        <h1 className="text-center font-serif text-xl font-semibold tracking-tight text-confetti-ink">
          Account
        </h1>
      </div>
      <h1 className="hidden font-serif text-[2.625rem] leading-none font-semibold tracking-tight text-confetti-ink lg:block">
        Account
      </h1>

      <div className="flex items-center gap-4 px-1">
        <Avatar initials={initials} size="lg" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="truncate font-serif text-2xl leading-tight font-semibold tracking-tight text-confetti-ink">
            {name || "Add your name"}
          </p>
          <p className="truncate text-sm text-confetti-muted">{email}</p>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <SettingsGroup label="Profile">
          <SettingsRow
            title="Name"
            value={name || "Not set"}
            onClick={() => open("name")}
          />
          <button
            type="button"
            onClick={() => open("birthday")}
            className="flex min-h-14.5 w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-confetti-ink/3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-confetti-ink active:bg-confetti-ink/5"
          >
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[15px] font-semibold text-confetti-ink">Birthday</span>
              {ownBirthday ? (
                <span className="flex items-center gap-1.5 text-[13px] text-confetti-muted">
                  <LogoMark className="size-4" />
                  {formatOwnBirthdaySetting(ownBirthday)}
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-[13px] font-semibold text-confetti-ink">
                  <LogoMark className="size-4" />
                  Add yours
                </span>
              )}
            </span>
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              className="size-3.5 shrink-0 text-confetti-muted"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 3.5L10.5 8 6 12.5" />
            </svg>
          </button>
          <SettingsStaticRow
            title="Email"
            value={email}
            trailing={
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-bold text-confetti-ink ${
                  emailVerified ? "bg-circle-green/70" : "bg-confetti-border"
                }`}
              >
                {emailVerified ? "Verified" : "Not verified"}
              </span>
            }
          />
        </SettingsGroup>

        <SettingsGroup label="Security">
          <SettingsRow title="Change password" onClick={() => open("password")} />
        </SettingsGroup>

        <SettingsGroup
          label="Region"
          helper="Reminders are sent at your chosen time in this time zone."
        >
          <SettingsRow
            title="Time zone"
            value={timeZoneLabel}
            onClick={() => open("timezone")}
          />
        </SettingsGroup>
      </div>

      <div className="flex flex-col items-center gap-3">
        <form action={logOut} className="w-full">
          <FormSubmitButton variant="secondary" pendingLabel="Logging out…">
            Log out
          </FormSubmitButton>
        </form>
        <button
          type="button"
          onClick={() => open("delete")}
          className="inline-flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-[15px] font-bold text-confetti-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-danger"
        >
          Delete account
        </button>
      </div>

      <ResponsiveDialog
        isOpen={panel === "name"}
        onClose={close}
        labelledBy={namePanelTitleId}
        mobile="sheet"
      >
        <NamePanel currentName={name} onClose={close} onSaved={handleSaved} />
      </ResponsiveDialog>

      <ResponsiveDialog
        isOpen={panel === "birthday"}
        onClose={close}
        labelledBy={birthdayPanelTitleId}
        mobile="sheet"
      >
        <BirthdayPanel
          key={ownBirthday ? `${ownBirthday.month}-${ownBirthday.day}-${ownBirthday.year}` : "none"}
          current={ownBirthday}
          onClose={close}
          onSaved={handleSaved}
        />
      </ResponsiveDialog>

      <ResponsiveDialog
        isOpen={panel === "timezone"}
        onClose={close}
        labelledBy={timeZonePanelTitleId}
        mobile="sheet"
      >
        <TimeZonePanel
          currentTimeZone={timeZone}
          groups={timeZoneGroups}
          onClose={close}
          onSaved={handleSaved}
        />
      </ResponsiveDialog>

      <ResponsiveDialog
        isOpen={panel === "password"}
        onClose={close}
        labelledBy={changePasswordTitleId}
        mobile="screen"
      >
        <ChangePasswordPanel email={email} onClose={close} onSaved={handleSaved} />
      </ResponsiveDialog>

      <ResponsiveDialog
        isOpen={panel === "delete"}
        onClose={close}
        labelledBy={deleteAccountTitleId}
        mobile="sheet"
        dismissable={!isDeleting}
      >
        <DeleteAccountPanel
          birthdayCount={birthdayCount}
          circleCount={circleCount}
          enabled={deletionEnabled}
          onClose={() => {
            if (!isDeleting) close();
          }}
          onBusyChange={setIsDeleting}
        />
      </ResponsiveDialog>

      {toast && (
        <Toast key={toast.key} message={toast.message} onDone={() => setToast(null)} />
      )}
    </main>
  );
};
