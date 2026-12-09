// Pastel confetti around the auth screens. Positions are relative to the
// screen's column: below sm (phone) the pieces sit only in the 24px side
// margins so they never cover text or controls; from sm up they sit around the
// outside of the card, as on the original login. Purely decorative.
const pieces = [
  "top-16 left-1.5 size-3 rotate-8 rounded-[3px] bg-circle-pink sm:-top-10 sm:left-3",
  "top-10 right-2 size-2.5 rounded-full bg-circle-blue sm:-top-1.5 sm:right-14",
  "top-36 left-1 h-2 w-4 -rotate-20 rounded-full bg-circle-yellow sm:top-32 sm:-left-16",
  "top-40 right-1.5 size-[11px] rotate-45 rounded-[2px] bg-circle-green sm:top-56 sm:-right-15",
  "top-56 right-2.5 size-2.5 rounded-full bg-circle-purple sm:top-auto sm:right-auto sm:-bottom-10 sm:left-20",
  "top-50 left-1.5 h-2 w-4 rotate-30 rounded-full bg-confetti-coral/70 sm:top-auto sm:left-auto sm:-right-6 sm:-bottom-3",
];

export const ConfettiScatter = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0">
    {pieces.map((className) => (
      <span key={className} className={`absolute ${className}`} />
    ))}
  </div>
);
