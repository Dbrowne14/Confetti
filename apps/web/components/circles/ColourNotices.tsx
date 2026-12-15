import {
  ALL_COLOURS_USED,
  CIRCLE_PALETTE,
  formatColourClash,
  getColourClashes,
  getPaletteColour,
} from "@confetti/core/palette";
import type { Circle } from "@confetti/core/types";

// In place of "New circle" when every colour is used: how to free one.
export const AllColoursUsed = () => (
  <div className="col-span-full flex items-center gap-3 rounded-2xl border border-dashed border-confetti-ink/25 p-4 sm:p-5">
    <span aria-hidden className="grid shrink-0 grid-cols-5 gap-0.5">
      {CIRCLE_PALETTE.map((entry) => (
        <span key={entry.key} className="size-1.5 rounded-full" style={{ backgroundColor: entry.colour }} />
      ))}
    </span>
    <div className="min-w-0">
      <p className="text-sm font-semibold text-confetti-ink">{ALL_COLOURS_USED.title}</p>
      <p className="text-[13px] text-confetti-muted">{ALL_COLOURS_USED.body}</p>
    </div>
  </div>
);

// One card per circle left sharing a colour from before Phase 7.9. Nothing
// changes until the user picks; the button opens that circle.
export const ColourClashes = ({
  circles,
  freeColours,
  onChoose,
}: {
  circles: Circle[];
  freeColours: number;
  onChoose: (circleId: number) => void;
}) => {
  const clashes = getColourClashes(circles);
  if (clashes.length === 0) return null;
  return (
    <div className="flex flex-col gap-3">
      {clashes.map((clash) => {
        const copy = formatColourClash(clash, freeColours);
        const colour = getPaletteColour(clash.circle.colourKey).colour;
        return (
          <section
            key={clash.circle.id}
            aria-label={copy.title}
            className="flex flex-col gap-2 rounded-2xl border border-confetti-coral/40 bg-confetti-raised p-4"
          >
            <div className="flex items-center gap-2">
              <span aria-hidden className="flex -space-x-1">
                <span className="size-3.5 rounded-full ring-2 ring-confetti-raised" style={{ backgroundColor: colour }} />
                <span className="size-3.5 rounded-full ring-2 ring-confetti-raised" style={{ backgroundColor: colour }} />
              </span>
              <h2 className="text-sm font-semibold text-confetti-ink">{copy.title}</h2>
            </div>
            <p className="text-[13px] text-confetti-muted">{copy.body}</p>
            {copy.action && (
              <button
                type="button"
                onClick={() => onChoose(clash.circle.id)}
                className="min-h-11 cursor-pointer self-start rounded-full border border-confetti-ink px-4 text-sm font-semibold text-confetti-ink transition-colors hover:bg-confetti-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink"
              >
                {copy.action}
              </button>
            )}
          </section>
        );
      })}
    </div>
  );
};
