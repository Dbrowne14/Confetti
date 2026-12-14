// The Confetti wordmark: the "burst from the square" mark (the ink square
// with four pieces of confetti breaking out of its top-right corner, as on
// mobile) and the serif name. The mark is drawn at the text's size and
// aligned to its square, not its box: the square's bottom sits on the text
// baseline (the square ends 3/48 above the box's bottom), so the square is
// about the height of the capital C and the pieces rise above the letters.
export const ConfettiBrand = () => {
  return (
    <div className="flex items-baseline gap-1 font-serif text-2xl leading-none font-semibold tracking-tight text-confetti-ink">
      <svg
        aria-hidden
        viewBox="0 0 48 48"
        className="size-[1em] shrink-0 translate-y-[0.0625em]"
      >
        <rect x="3" y="13" width="32" height="32" rx="9" fill="#3b2419" />
        <rect
          x="33"
          y="4"
          width="10"
          height="4.5"
          rx="1.6"
          fill="#f5866b"
          transform="rotate(-32 38 6.2)"
        />
        <circle cx="43.5" cy="17" r="2.8" fill="#2e4a6b" />
        <path d="M24 2.5 30 4l-4.6 4.3z" fill="#e0a33c" />
        <path
          d="M38.5 26c1.4-1.8 2.8 1.8 4.2 0s2.8 1.8 4.2 0"
          stroke="#6e9e6a"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      <span>Confetti</span>
    </div>
  );
};
