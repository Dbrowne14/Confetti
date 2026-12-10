// Public configuration, inlined at build time from apps/mobile/.env
// (EXPO_PUBLIC_ variables are bundled into the app: never put secrets here).
// Expo only inlines `process.env.EXPO_PUBLIC_X` written out in full.

const required = (name: string, value: string | undefined) => {
  if (!value) {
    throw new Error(`${name} is missing. Copy apps/mobile/.env.example to apps/mobile/.env.`);
  }
  return value;
};

export const env = {
  supabaseUrl: required("EXPO_PUBLIC_SUPABASE_URL", process.env.EXPO_PUBLIC_SUPABASE_URL),
  supabaseKey: required(
    "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  ),
  // The deployed web app: its /auth/confirm handles email links, and it hosts
  // the account deletion endpoint.
  webUrl: required("EXPO_PUBLIC_WEB_URL", process.env.EXPO_PUBLIC_WEB_URL).replace(/\/$/, ""),
};
