import { fieldBase } from "@/components/ui/FormSection";

// Search field for Upcoming: a magnifier, the field, and a coral "Cancel"
// once something is typed. Escape also clears it.
export const UpcomingSearch = ({
  query,
  onChange,
}: {
  query: string;
  onChange: (query: string) => void;
}) => (
  <div role="search" className="flex items-center gap-3">
    <div className="relative min-w-0 flex-1">
      <label htmlFor="upcoming-search" className="sr-only">
        Search birthdays by name
      </label>
      <svg
        aria-hidden
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-confetti-muted"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        id="upcoming-search"
        type="search"
        value={query}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") onChange("");
        }}
        placeholder="Search by name"
        autoComplete="off"
        className={`${fieldBase} h-11 rounded-full pr-4 pl-11 focus:border-[1.5px] focus:border-confetti-ink`}
      />
    </div>
    {query && (
      <button
        type="button"
        onClick={() => onChange("")}
        className="-mx-2 min-h-11 shrink-0 cursor-pointer rounded-lg px-2 text-[15px] font-semibold text-confetti-coral focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink"
      >
        Cancel
      </button>
    )}
  </div>
);
