import { ReactNode } from "react";

const toneStyles = {
  error:
    "border-confetti-danger/20 bg-confetti-danger/8 text-confetti-danger-strong",
  success: "border-confetti-success/30 bg-circle-green/40 text-confetti-ink",
};

const dotStyles = {
  error: "bg-confetti-danger",
  success: "bg-confetti-success",
};

// Form-level message: errors (role=alert) and confirmations (role=status).
export const Banner = ({
  tone,
  children,
}: {
  tone: keyof typeof toneStyles;
  children: ReactNode;
}) => (
  <div
    role={tone === "error" ? "alert" : "status"}
    className={`flex gap-3 rounded-xl border px-4 py-3 text-sm leading-snug ${toneStyles[tone]}`}
  >
    <span
      aria-hidden
      className={`mt-[0.4rem] size-2 shrink-0 rounded-full ${dotStyles[tone]}`}
    />
    <p>{children}</p>
  </div>
);
