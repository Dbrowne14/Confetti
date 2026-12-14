import { ImageResponse } from "next/og";
import { colours } from "@confetti/core/tokens";

// Home-screen icon for iPhone and iPad ("Add to Home Screen"): the burst
// mark on the page colour, since iOS fills transparency with black.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: colours.bg,
        }}
      >
        <svg width="132" height="132" viewBox="0 0 48 48">
          <rect x="3" y="13" width="32" height="32" rx="9" fill={colours.ink} />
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
      </div>
    ),
    size,
  );
}
