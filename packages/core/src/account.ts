// Small pure helpers for the auth and account screens.

// "Nicole Kajzer" -> "NK", "Cher" -> "C", no name -> first letter of the email.
export const getAccountInitials = (
  displayName: string | null,
  email: string,
): string => {
  const words = (displayName ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return (email.trim()[0] ?? "?").toUpperCase();
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (first + last).toUpperCase();
};

// 42 -> "0:42", 60 -> "1:00"
export const formatCooldown = (seconds: number): string => {
  const safe = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
};

// Seconds left of a cooldown that started at `sentAt` (ms since epoch).
export const getCooldownRemaining = (
  sentAt: number | null,
  now: number,
  cooldownSeconds: number,
): number => {
  if (sentAt === null) return 0;
  const elapsed = (now - sentAt) / 1000;
  return Math.max(0, Math.ceil(cooldownSeconds - elapsed));
};

// "16 birthdays and their gift notes", "1 circle"
export const pluralise = (count: number, singular: string, plural: string) =>
  `${count} ${count === 1 ? singular : plural}`;
