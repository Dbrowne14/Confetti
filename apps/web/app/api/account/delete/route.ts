import type { AccountDeletionResponse } from "@confetti/core/api";
import { deleteUserAccount } from "@/lib/auth/accountDeletion";
import { isAccountDeletionEnabled } from "@/lib/auth/features";
import { createStatelessClient } from "@/lib/supabase/admin";

// Account deletion for the mobile app, which can't hold the secret key.
// Authenticated with the user's own access token ("Authorization: Bearer"),
// which Supabase verifies; the password is re-checked before anything is
// deleted. Same rules as the web's deleteAccount Server Action.

const reply = (body: AccountDeletionResponse, status: number) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!isAccountDeletionEnabled()) {
    return reply({ ok: false, error: "Account deletion isn’t available yet." }, 403);
  }

  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const { data, error } = token
    ? await createStatelessClient().auth.getUser(token)
    : { data: null, error: true };
  const user = data?.user;
  if (error || !user) {
    return reply({ ok: false, error: "Your session has ended. Log in again." }, 401);
  }

  const body: unknown = await request.json().catch(() => null);
  const password =
    typeof body === "object" && body !== null && "password" in body &&
    typeof body.password === "string"
      ? body.password
      : "";

  const result = await deleteUserAccount(user, password);
  return reply(result, result.ok ? 200 : result.field ? 400 : 500);
}
