type ArrowButtonProps = {
  direction: "left" | "right";
  onClick: () => void;
  disabled?: boolean;
  label: string;
  // "sm" fits beside a section label (Next up) without making the row taller.
  size?: "md" | "sm";
};

const sizeClass = { md: "size-8 rounded-lg", sm: "size-6 rounded-md" } as const;

export const ArrowButton = ({
  direction,
  onClick,
  disabled = false,
  label,
  size = "md",
}: ArrowButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`flex ${sizeClass[size]} items-center justify-center border border-confetti-border text-confetti-ink transition-colors hover:bg-confetti-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink disabled:cursor-not-allowed disabled:text-confetti-muted disabled:opacity-40 disabled:hover:bg-transparent`}
    >
      <svg
        width={size === "sm" ? 12 : 14}
        height={size === "sm" ? 12 : 14}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className={direction === "left" ? "rotate-180" : ""}
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
    </button>
  );
};
