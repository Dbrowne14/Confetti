import { sectionLabelClass } from "@/components/ui/sectionLabel";
import { ReactNode } from "react";

export const fieldBase =
  "w-full min-w-0 rounded-xl border border-confetti-border bg-confetti-surface px-3 text-sm text-confetti-ink placeholder:text-confetti-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-confetti-ink";

// `action` sits at the right of the label row (e.g. "+ Add people").
export const FormSection = ({
  label,
  action,
  children,
}: {
  label: string;
  action?: ReactNode;
  children: ReactNode;
}) => {
  const heading = (
    <h3 className={sectionLabelClass}>
      {label}
    </h3>
  );
  return (
    <section className="flex flex-col gap-2">
      {action ? (
        <div className="flex items-center justify-between gap-3">
          {heading}
          {action}
        </div>
      ) : (
        heading
      )}
      {children}
    </section>
  );
};
