const toneStyles = {
  blue: "bg-circle-blue",
  green: "bg-circle-green",
  yellow: "bg-circle-yellow",
  pink: "bg-circle-pink",
};

const glyphs = {
  envelope: (
    <>
      <rect x="4" y="7" width="24" height="18" rx="3.5" />
      <path d="M5 9l11 8.5L27 9" />
    </>
  ),
  check: <path d="M8 16.5l5.5 5.5L24.5 10" />,
  lock: (
    <>
      <rect x="7" y="14" width="18" height="13" rx="3" />
      <path d="M11 14v-3.5a5 5 0 0 1 10 0V14" />
    </>
  ),
};

// Six pieces of confetti around the seal.
const pieces = [
  "top-1 left-7 size-2.5 rotate-45 rounded-[2px] bg-circle-green",
  "top-0 right-9 h-2 w-4 rotate-30 rounded-full bg-confetti-coral/70",
  "top-5 right-3 h-2 w-4 -rotate-20 rounded-full bg-circle-yellow",
  "top-6 left-3 size-2.5 rotate-8 rounded-[2px] bg-circle-pink",
  "bottom-5 left-4 size-2 rounded-full bg-circle-purple",
  "right-4 bottom-7 size-2 rounded-full bg-circle-blue",
];

// 96px pastel circle with an ink glyph: inbox, success and expired states.
export const StatusSeal = ({
  tone,
  glyph,
}: {
  tone: keyof typeof toneStyles;
  glyph: keyof typeof glyphs;
}) => (
  <div aria-hidden className="relative flex h-30 w-36 items-center justify-center">
    {pieces.map((className) => (
      <span key={className} className={`absolute ${className}`} />
    ))}
    <span
      className={`flex size-24 items-center justify-center rounded-full ${toneStyles[tone]}`}
    >
      <svg
        viewBox="0 0 32 32"
        className="size-9 text-confetti-ink"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {glyphs[glyph]}
      </svg>
    </span>
  </div>
);
