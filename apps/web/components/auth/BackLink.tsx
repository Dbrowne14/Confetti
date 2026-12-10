import Link from "next/link";

export const backButtonClass =
  "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-confetti-border bg-confetti-surface text-confetti-ink transition-colors hover:bg-confetti-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink active:bg-confetti-border";

export const BackChevron = () => (
  <svg
    aria-hidden
    viewBox="0 0 16 16"
    className="size-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M10 3.5L5.5 8l4.5 4.5" />
  </svg>
);

export const BackLink = ({ href, label }: { href: string; label: string }) => (
  <Link href={href} aria-label={label} className={backButtonClass}>
    <BackChevron />
  </Link>
);
