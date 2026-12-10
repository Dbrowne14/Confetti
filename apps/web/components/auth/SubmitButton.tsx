import { ReactNode } from "react";
import { buttonDisabled, buttonStyles } from "./authStyles";
import { Spinner } from "./Spinner";

type SubmitButtonProps = {
  children: ReactNode;
  // Present-tense label while the request runs, e.g. "Logging in…".
  pendingLabel: string;
  pending: boolean;
  disabled?: boolean;
  variant?: keyof typeof buttonStyles;
  type?: "submit" | "button";
  onClick?: () => void;
  className?: string;
};

export const SubmitButton = ({
  children,
  pendingLabel,
  pending,
  disabled = false,
  variant = "primary",
  type = "submit",
  onClick,
  className = "",
}: SubmitButtonProps) => (
  <button
    type={type}
    onClick={onClick}
    disabled={pending || disabled}
    aria-disabled={pending || disabled}
    className={`${buttonStyles[variant]} ${pending ? "opacity-90" : buttonDisabled[variant]} ${className}`}
  >
    {pending ? (
      <>
        <Spinner />
        <span>{pendingLabel}</span>
      </>
    ) : (
      children
    )}
  </button>
);
