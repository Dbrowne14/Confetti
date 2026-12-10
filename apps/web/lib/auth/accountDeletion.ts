import "server-only";
import type { AccountDeletionResponse } from "@confetti/core/api";
import { createAdminClient, createStatelessClient } from "@/lib/supabase/admin";

// Deletes a signed-in user's account after re-checking their password. Used
// by the web Server Action (cookie session) and the mobile endpoint (bearer
// token); both pass a user record verified by Supabase on the server, never
// an ID taken from the request.
export const deleteUserAccount = async (
  user: { id: string; email?: string | null },
  password: string,
): Promise<AccountDeletionResponse> => {
  if (!user.email) {
    return { ok: false, error: "Your session has ended. Log in again." };
  }
  if (password === "") {
    return { ok: false, error: "Enter your password.", field: "password" };
  }

  // Re-confirm with the password, using a client that keeps no session.
  const { data: check, error: checkError } =
    await createStatelessClient().auth.signInWithPassword({
      email: user.email,
      password,
    });
  if (checkError || check.user?.id !== user.id) {
    if (checkError?.status === 429) {
      return { ok: false, error: "Too many attempts. Wait a minute, then try again." };
    }
    return { ok: false, error: "That’s not your password.", field: "password" };
  }

  // Delete the auth user. people, circles and profiles reference auth.users
  // ON DELETE CASCADE (migrations 20261208120000 and 20261209120000), so all
  // of the user's data goes in the same database transaction: it either all
  // goes or nothing changes. Deleting the auth user also removes every
  // session and refresh token, signing out all devices.
  const { error: deleteError } = await createAdminClient().auth.admin.deleteUser(user.id);
  if (deleteError) {
    console.error("deleteAccount: auth delete failed", deleteError.code, deleteError.message);
    return { ok: false, error: "We couldn’t delete your account just now. Please try again." };
  }
  return { ok: true };
};
