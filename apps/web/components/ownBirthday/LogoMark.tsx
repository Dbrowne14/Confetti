import type { Pieces } from "./OwnBirthdayProvider";

// The "burst from the square" mark (as the header's ConfettiBrand): the ink
// square with four confetti pieces breaking out of its top-right corner.
// `pieces` animates them on the user's birthday (see globals.css).
export const LogoMark = ({
  className = "size-7",
  pieces = "still",
}: {
  className?: string;
  pieces?: Pieces;
}) => (
  <svg aria-hidden viewBox="0 0 48 48" className={`shrink-0 overflow-visible ${className}`}>
    <rect x="3" y="13" width="32" height="32" rx="9" fill="#3b2419" />
    <BurstPieces pieces={pieces}>
      <g style={{ "--burst-x": "-8px", "--burst-y": "8px" } as React.CSSProperties}>
        <rect x="33" y="4" width="10" height="4.5" rx="1.6" fill="#f5866b" transform="rotate(-32 38 6.2)" />
      </g>
      <g style={{ "--burst-x": "-4px", "--burst-y": "10px" } as React.CSSProperties}>
        <path d="M24 2.5 30 4l-4.6 4.3z" fill="#e0a33c" />
      </g>
      <g style={{ "--burst-x": "-10px", "--burst-y": "2px" } as React.CSSProperties}>
        <circle cx="43.5" cy="17" r="2.8" fill="#2e4a6b" />
      </g>
      <g style={{ "--burst-x": "-10px", "--burst-y": "-2px" } as React.CSSProperties}>
        <path
          d="M38.5 26c1.4-1.8 2.8 1.8 4.2 0s2.8 1.8 4.2 0"
          stroke="#6e9e6a"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </BurstPieces>
  </svg>
);

// The pieces' wrapper: hidden while pending, animated on a burst.
export const BurstPieces = ({ pieces, children }: { pieces: Pieces; children: React.ReactNode }) => (
  <g
    className={pieces === "burst" ? "confetti-burst" : undefined}
    opacity={pieces === "pending" ? 0 : undefined}
  >
    {children}
  </g>
);
