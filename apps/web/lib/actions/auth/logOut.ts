"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { clearAuthFlowCookies } from "@/lib/auth/flowCookies";

// Signs out this device only; other devices stay signed in.
export const logOut = async () => {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  await clearAuthFlowCookies();
  redirect("/login");
};
