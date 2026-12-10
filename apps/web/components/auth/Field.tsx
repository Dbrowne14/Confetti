import { ReactNode } from "react";
import { authLabel } from "./authStyles";

export const fieldErrorId = (id: string) => `${id}-error`;

// Label row (with an optional action on the right, e.g. "Forgot password?"),
// the control, then either an error or extra content such as password rules.
export const Field = ({
  label,
  htmlFor,
  action,
  error,
  children,
  after,
}: {
  label: string;
  htmlFor: string;
  action?: ReactNode;
  error?: string | null;
  children: ReactNode;
  after?: ReactNode;
}) => (
  <div className="flex flex-col gap-2">
    <div className="flex min-h-5 items-end justify-between gap-3">
      <label htmlFor={htmlFor} className={`${authLabel} pb-0.5`}>
        {label}
      </label>
      {action}
    </div>
    {children}
    {error ? (
      <p
        id={fieldErrorId(htmlFor)}
        className="text-[13px] leading-snug font-medium text-confetti-danger"
      >
        {error}
      </p>
    ) : (
      after
    )}
  </div>
);
