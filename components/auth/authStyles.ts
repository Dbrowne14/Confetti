// Class strings for the auth and account forms (design handoff sizes:
// 52px inputs and buttons, 14px radius, 16px input text so iOS doesn't zoom).

export const authLabel =
  "text-[11.5px] leading-none font-semibold tracking-[0.14em] text-confetti-muted uppercase";

export const authInput =
  "h-13 w-full min-w-0 rounded-[14px] border-[1.5px] border-confetti-border bg-confetti-surface pr-3 pl-4 text-base font-medium text-confetti-ink outline-none transition-colors placeholder:font-normal placeholder:text-confetti-placeholder focus:border-confetti-ink disabled:opacity-60 aria-[invalid=true]:border-confetti-danger aria-[invalid=true]:ring-3 aria-[invalid=true]:ring-confetti-danger/10 motion-reduce:transition-none";

const buttonBase =
  "flex h-13 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[14px] px-4 text-base font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink disabled:cursor-not-allowed motion-reduce:transition-none";

export const buttonStyles = {
  primary: `${buttonBase} bg-confetti-ink text-confetti-surface shadow-[0_8px_18px_rgb(59_36_25/0.16)] hover:bg-confetti-ink/90 active:bg-confetti-ink/80`,
  secondary: `${buttonBase} border-[1.5px] border-confetti-border bg-confetti-surface/60 text-confetti-ink hover:bg-confetti-surface active:bg-confetti-active`,
  danger: `${buttonBase} bg-confetti-danger text-confetti-surface shadow-[0_8px_18px_rgb(59_36_25/0.12)] hover:bg-confetti-danger/90 active:bg-confetti-danger/80`,
  ghost: `${buttonBase} h-11 text-confetti-ink hover:bg-confetti-ink/5`,
};

// Disabled-but-not-busy buttons fade; busy ones stay solid with a spinner.
export const buttonDisabled = {
  primary: "disabled:opacity-45",
  secondary: "disabled:opacity-60",
  danger: "disabled:bg-confetti-danger/50 disabled:shadow-none",
  ghost: "disabled:opacity-45",
};

// Underlined text link with a 44px tall hit area.
export const textLink =
  "inline-flex min-h-11 cursor-pointer items-center font-bold text-confetti-ink underline decoration-confetti-ink/30 decoration-[1.5px] underline-offset-3 hover:decoration-confetti-ink focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink";
