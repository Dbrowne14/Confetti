"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, createStatelessClient } from "@/lib/supabase/admin";
import { clearAuthFlowCookies } from "@/lib/auth/flowCookies";
import { isAccountDeletionEnabled } from "@/lib/auth/features";
import { readString } from "@/lib/actions/formData";
import { FormState } from "../formState";

export const deleteAccount = async (
  _previous: FormState<"password">,
  formData: FormData,
): Promise<FormState<"password">> => {
  if (!isAccountDeletionEnabled()) {
    return { formError: "Account deletion isn’t available yet.", at: Date.now() };
  }

  // 1. Who is asking: a fresh, server-verified user record from the session.
  //    The user ID is never taken from the request body.
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  const user = userData?.user;
  if (userError || !user?.email) {
    return { formError: "Your session has ended. Log in again.", at: Date.now() };
  }

  // 2. Re-confirm with the password, using a client that keeps no session.
  const password = readString(formData, "password");
  if (password === "") {
    return { fieldErrors: { password: "Enter your password." }, at: Date.now() };
  }
  const { data: check, error: checkError } =
    await createStatelessClient().auth.signInWithPassword({
      email: user.email,
      password,
    });
  if (checkError || check.user?.id !== user.id) {
    if (checkError?.status === 429) {
      return {
        formError: "Too many attempts. Wait a minute, then try again.",
        at: Date.now(),
      };
    }
    return {
      fieldErrors: { password: "That’s not your password." },
      at: Date.now(),
    };
  }

  // 3. Delete the auth user. people, circles and profiles reference
  //    auth.users ON DELETE CASCADE (migrations 20261208120000 and
  //    20261209120000), so all of the user's data goes in the same database
  //    transaction: it either all goes or nothing changes. Without those
  //    migrations the foreign keys block the delete and nothing is removed.
  //    Deleting the auth user also removes every session and refresh token,
  //    signing out all devices.
  const { error: deleteError } = await createAdminClient().auth.admin.deleteUser(
    user.id,
  );
  if (deleteError) {
    console.error("deleteAccount: auth delete failed", deleteError.code, deleteError.message);
    return {
      formError: "We couldn’t delete your account just now. Please try again.",
      at: Date.now(),
    };
  }

  // 4. Clear this browser's cookies. The access token can't be used to mint
  //    new sessions any more; the call may fail now the user is gone.
  await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
  await clearAuthFlowCookies();
  redirect("/login?notice=deleted");
};
