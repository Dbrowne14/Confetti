import Svg, { Circle, Path, Rect } from "react-native-svg";
import { colours } from "@/theme";

// The "burst from the square" mark: the ink square with four pieces of
// confetti breaking out of its top-right corner, in circle colours. At 16pt
// and below the pieces are too small to read, so the plain square is used,
// except with `withPieces` (on the user's birthday, Phase 7.9).
export const LogoMark = ({ size, withPieces = false }: { size: number; withPieces?: boolean }) =>
  size <= 16 && !withPieces ? (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessible={false}>
      <Rect x={4} y={4} width={40} height={40} rx={11} fill={colours.ink} />
    </Svg>
  ) : (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessible={false}>
      <Rect x={3} y={13} width={32} height={32} rx={9} fill={colours.ink} />
      <Rect
        x={33}
        y={4}
        width={10}
        height={4.5}
        rx={1.6}
        fill="#f5866b"
        transform="rotate(-32 38 6.2)"
      />
      <Circle cx={43.5} cy={17} r={2.8} fill="#2e4a6b" />
      <Path d="M24 2.5 30 4l-4.6 4.3z" fill="#e0a33c" />
      <Path
        d="M38.5 26c1.4-1.8 2.8 1.8 4.2 0s2.8 1.8 4.2 0"
        stroke="#6e9e6a"
        strokeWidth={2.2}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );

// How far the square's bottom edge sits above the bottom of the mark's box
// (the square ends at y=45 of 48), so callers can rest the square, not the
// box, on a text baseline.
export const logoSquareInset = (size: number) => (size * 3) / 48;
