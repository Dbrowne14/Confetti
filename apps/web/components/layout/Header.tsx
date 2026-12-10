"use client";
import { usePathname } from "next/navigation";
import { ConfettiBrand } from "./ConfettiBrand";
import { FloatingNav } from "./FloatingNav";
import { AccountButton } from "./AccountButton";
import { AddBirthdayButton } from "@/components/birthdayForm/AddBirthdayButton";

export const Header = ({ initials }: { initials: string }) => {
  // Account is a pushed screen on phones: its own back bar, no header or tab bar.
  const isAccount = usePathname().startsWith("/account");

  return (
    <header
      className={`sticky top-0 z-40 border-confetti-border bg-confetti-bg/90 sm:border-b ${isAccount ? "max-lg:hidden" : ""}`}
    >
      <div className="mx-auto w-full max-w-280 px-5 sm:px-6">
        <div className="flex items-center py-3 lg:grid lg:h-18 lg:grid-cols-[1fr_auto_1fr] lg:py-0">
          <ConfettiBrand />
          <AccountButton initials={initials} className="-my-1 ml-auto flex lg:hidden" />
          <div className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 mx-auto flex w-fit items-center gap-2 lg:contents">
            <FloatingNav />
            <div className="ml-auto flex items-center gap-3">
              <AddBirthdayButton />
              <AccountButton initials={initials} className="hidden lg:flex" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
