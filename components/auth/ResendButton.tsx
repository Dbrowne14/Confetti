"use client";

import { useActionState, useEffect, useState } from "react";
import { FormState } from "@/lib/actions/formState";
import { formatCooldown } from "@/lib/utils/accountUtils";
import { Banner } from "./Banner";
import { SubmitButton } from "./SubmitButton";

// "Resend" with a visible 60-second cooldown and a confirmation banner (E1).
export const ResendButton = ({
  action,
  label,
  initialCooldown,
  variant = "secondary",
}: {
  action: () => Promise<FormState>;
  label: string;
  initialCooldown: number;
  variant?: "primary" | "secondary";
}) => {
  const [state, formAction, pending] = useActionState<FormState>(action, {});
  const [remaining, setRemaining] = useState(initialCooldown);

  // Restart the countdown whenever the server reports one.
  const [responseAt, setResponseAt] = useState(state.at);
  if (state.at !== responseAt) {
    setResponseAt(state.at);
    setRemaining(state.cooldownSeconds ?? 0);
  }

  const isCoolingDown = remaining > 0;
  useEffect(() => {
    if (!isCoolingDown) return;
    const timer = window.setInterval(
      () => setRemaining((seconds) => Math.max(0, seconds - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [isCoolingDown]);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      {state.formError ? (
        <Banner tone="error">{state.formError}</Banner>
      ) : (
        state.success && <Banner tone="success">{state.success}</Banner>
      )}
      <SubmitButton
        variant={variant}
        pending={pending}
        pendingLabel="Sending…"
        disabled={isCoolingDown}
      >
        {isCoolingDown ? (
          <span>
            Resend in <span className="tabular-nums">{formatCooldown(remaining)}</span>
          </span>
        ) : (
          label
        )}
      </SubmitButton>
    </form>
  );
};
