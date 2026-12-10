import { AppState } from "react-native";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@confetti/core/database";
import { env } from "./env";
import { secureStorage } from "./secureStorage";

// The app's one Supabase client. It uses the publishable key only: all data
// access is limited by RLS to the signed-in user, exactly as on the web.
export const supabase = createClient<Database>(env.supabaseUrl, env.supabaseKey, {
  auth: {
    storage: secureStorage,
    persistSession: true,
    autoRefreshToken: true,
    // No URL to read a session from in a native app.
    detectSessionInUrl: false,
  },
});

// Refresh tokens only while the app is in the foreground (Supabase's advice
// for React Native); the session refreshes on return if it expired meanwhile.
AppState.addEventListener("change", (state) => {
  if (state === "active") supabase.auth.startAutoRefresh();
  else supabase.auth.stopAutoRefresh();
});

// Where links in auth emails land: the web app verifies them (in a browser).
// App users type the code from the same email instead.
export const authEmailRedirect = `${env.webUrl}/auth/confirm`;
