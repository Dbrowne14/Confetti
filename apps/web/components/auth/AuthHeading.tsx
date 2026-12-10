import { ReactNode } from "react";

// The rotated coral logo mark from the original login.
export const LogoMark = ({ size }: { size: "lg" | "sm" }) => (
  <span
    aria-hidden
    className={`${size === "lg" ? "size-6" : "size-5"} shrink-0 rotate-12 rounded-[30%] bg-confetti-coral`}
  />
);

// Centred screen header. "brand" is the Log in wordmark; "title" is used on
// every other screen. `visual` replaces the logo mark (e.g. a status seal).
export const AuthHeading = ({
  variant = "title",
  title,
  subtitle,
  visual,
}: {
  variant?: "brand" | "title";
  title: string;
  subtitle?: ReactNode;
  visual?: ReactNode;
}) => (
  <header
    className={`flex flex-col items-center text-center ${variant === "brand" ? "mb-8.5" : "mb-7"}`}
  >
    {visual ?? <LogoMark size={variant === "brand" ? "lg" : "sm"} />}
    <h1
      className={`mt-4 font-serif font-semibold tracking-tight text-balance text-confetti-ink ${
        variant === "brand"
          ? "text-[2.875rem] leading-none"
          : "text-[1.875rem] leading-[1.1]"
      }`}
    >
      {title}
    </h1>
    {subtitle && (
      <p className="mt-3 max-w-80 text-[15.5px] leading-normal text-pretty text-confetti-muted">
        {subtitle}
      </p>
    )}
  </header>
);
