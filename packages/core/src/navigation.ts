// The four main destinations, in order. Each app maps them to its own routes
// (Next.js paths on web, Expo Router screens on mobile).
export const mainDestinations = [
  "Calendar",
  "Upcoming",
  "Circles",
  "Reminders",
] as const;

export type MainDestination = (typeof mainDestinations)[number];
