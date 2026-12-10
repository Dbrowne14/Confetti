"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { clearAuthFlowCookies } from "@/lib/auth/flowCookies";
import { isAccountDeletionEnabled } from "@/lib/auth/features";
import { deleteUserAccount } from "@/lib/auth/accountDeletion";
import { readString } from "@/lib/actions/formData";
import { FormState } from "../formState";

export const deleteAccount = async (
  _previous: FormState<"password">,
  formData: FormData,
): Promise<FormState<"password">> => {
  if (!isAccountDeletionEnabled()) {
    return { formError: "Account deletion isn’t available yet.", at: Date.now() };
  }

  // Who is asking: a fresh, server-verified user record from the session.
  // The user ID is never taken from the request body.
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  const user = userData?.user;
  if (userError || !user?.email) {
    return { formError: "Your session has ended. Log in again.", at: Date.now() };
  }

  const result = await deleteUserAccount(user, readString(formData, "password"));
  if (!result.ok) {
    return result.field === "password"
      ? { fieldErrors: { password: result.error }, at: Date.now() }
      : { formError: result.error, at: Date.now() };
  }

  // Clear this browser's cookies. The access token can't be used to mint new
  // sessions any more; the call may fail now the user is gone.
  await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
  await clearAuthFlowCookies();
  redirect("/login?notice=deleted");
};
