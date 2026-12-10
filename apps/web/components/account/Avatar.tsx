const sizeStyles = {
  // Header button: 36px circle inside a 44px hit area (see AccountButton).
  sm: "size-9 text-[13px]",
  // Account profile block.
  lg: "size-15 text-2xl",
};

export const Avatar = ({
  initials,
  size,
}: {
  initials: string;
  size: keyof typeof sizeStyles;
}) => (
  <span
    aria-hidden
    className={`flex shrink-0 items-center justify-center rounded-full bg-circle-pink font-serif leading-none font-semibold text-confetti-ink ${sizeStyles[size]}`}
  >
    {initials}
  </span>
);
