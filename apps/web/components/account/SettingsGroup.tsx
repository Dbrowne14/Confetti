import { ReactNode } from "react";
import { authLabel } from "@/components/auth/authStyles";

export const SettingsGroup = ({
  label,
  helper,
  children,
}: {
  label: string;
  helper?: string;
  children: ReactNode;
}) => (
  <section className="flex flex-col gap-2.5">
    <h2 className={`${authLabel} px-1 text-[11px]`}>{label}</h2>
    <div className="divide-y divide-confetti-border overflow-hidden rounded-[18px] border border-confetti-border/60 bg-confetti-group">
      {children}
    </div>
    {helper && <p className="px-1 text-[12.5px] leading-snug text-confetti-muted">{helper}</p>}
  </section>
);

const Chevron = () => (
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
);

const rowLayout = "flex min-h-14.5 w-full items-center gap-3 px-4 py-2.5 text-left";

const RowText = ({ title, value }: { title: string; value?: string }) => (
  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
    <span className="text-[15px] font-semibold text-confetti-ink">{title}</span>
    {value && (
      <span className="truncate text-[13px] text-confetti-muted">{value}</span>
    )}
  </span>
);

// A row that opens an edit screen or sheet.
export const SettingsRow = ({
  title,
  value,
  onClick,
}: {
  title: string;
  value?: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`${rowLayout} cursor-pointer transition-colors hover:bg-confetti-ink/3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-confetti-ink active:bg-confetti-ink/5`}
  >
    <RowText title={title} value={value} />
    <Chevron />
  </button>
);

// A read-only row (e.g. Email, which can't be changed in this version).
export const SettingsStaticRow = ({
  title,
  value,
  trailing,
}: {
  title: string;
  value?: string;
  trailing?: ReactNode;
}) => (
  <div className={rowLayout}>
    <RowText title={title} value={value} />
    {trailing}
  </div>
);
