import { PasswordRule } from "@confetti/core/validation/auth";

// Live checklist under a new-password field. Met rules get a filled green
// circle with a tick; unmet rules an outlined circle and muted text.
export const PasswordRules = ({
  id,
  rules,
}: {
  id: string;
  rules: PasswordRule[];
}) => (
  <ul id={id} className="flex flex-col gap-1.5 pt-0.5" aria-live="polite">
    {rules.map((rule) => (
      <li
        key={rule.id}
        className={`flex items-center gap-2.5 text-[13px] ${rule.met ? "text-confetti-ink" : "text-confetti-muted"}`}
      >
        <span
          aria-hidden
          className={`flex size-4.5 shrink-0 items-center justify-center rounded-full border-[1.5px] ${
            rule.met
              ? "border-confetti-success/40 bg-circle-green text-confetti-ink"
              : "border-confetti-border"
          }`}
        >
          {rule.met && (
            <svg viewBox="0 0 12 12" className="size-2.5" fill="none">
              <path
                d="M2.5 6.2l2.2 2.2 4.8-4.9"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </span>
        <span>
          {rule.label}
          <span className="sr-only">{rule.met ? " (done)" : " (not yet)"}</span>
        </span>
      </li>
    ))}
  </ul>
);
