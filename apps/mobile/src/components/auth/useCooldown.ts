import { useEffect, useState } from "react";
import { getCooldownRemaining } from "@confetti/core/account";
import { RESEND_COOLDOWN_SECONDS } from "@confetti/core/validation/auth";

// Seconds until another email may be sent, ticking down once a second.
export const useCooldown = (sentAt: number | null) => {
  const [now, setNow] = useState(() => Date.now());
  // `now` can lag behind a fresh send until the next tick.
  const remaining = getCooldownRemaining(sentAt, Math.max(now, sentAt ?? 0), RESEND_COOLDOWN_SECONDS);
  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [remaining]);
  return remaining;
};
