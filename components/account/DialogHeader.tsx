import { CloseButton } from "@/components/ui/CloseButton";
import { BackChevron, backButtonClass } from "@/components/auth/BackLink";

// Title bar for the account panels. With `mobileBack` (pushed screens such as
// Change password) phones get a back button and a centred nav title; from lg
// up every panel gets a left-aligned title and a ✕ (when it can be closed).
export const DialogHeader = ({
  id,
  title,
  onClose,
  mobileBack = false,
  canClose = true,
}: {
  id: string;
  title: string;
  onClose: () => void;
  mobileBack?: boolean;
  canClose?: boolean;
}) => (
  <div
    className={`flex items-center gap-3 ${mobileBack ? "max-lg:grid max-lg:grid-cols-[2.75rem_1fr_2.75rem]" : ""}`}
  >
    {mobileBack && (
      <button
        type="button"
        onClick={onClose}
        aria-label="Back"
        className={`${backButtonClass} lg:hidden`}
      >
        <BackChevron />
      </button>
    )}
    <h2
      id={id}
      className={`min-w-0 flex-1 font-serif font-semibold tracking-tight text-confetti-ink lg:text-[1.625rem] lg:leading-tight ${
        mobileBack
          ? "text-center text-xl lg:text-left"
          : "text-[1.625rem] leading-tight"
      }`}
    >
      {title}
    </h2>
    {canClose && (
      <span className="hidden lg:block">
        <CloseButton onClose={onClose} />
      </span>
    )}
  </div>
);
