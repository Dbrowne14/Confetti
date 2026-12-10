import {
  ACCOUNT_DELETE_PATH,
  type AccountDeletionRequest,
  type AccountDeletionResponse,
} from "@confetti/core/api";
import { env } from "@/lib/env";
import { supabase } from "@/lib/supabase";
import { OFFLINE, SESSION_ENDED } from "./authErrors";

const FAILED = "We couldn’t delete your account just now. Please try again.";

// Asks the web app to delete the account (it holds the secret key needed to
// delete a user). Sends the user's own access token, which the server
// verifies, and the password, which it re-checks.
export const requestAccountDeletion = async (password: string): Promise<AccountDeletionResponse> => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return { ok: false, error: SESSION_ENDED };

  let response: Response;
  try {
    response = await fetch(`${env.webUrl}${ACCOUNT_DELETE_PATH}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ password } satisfies AccountDeletionRequest),
    });
  } catch {
    return { ok: false, error: OFFLINE };
  }

  const body = (await response.json().catch(() => null)) as AccountDeletionResponse | null;
  if (body && typeof body === "object" && "ok" in body) return body;
  return { ok: false, error: FAILED };
};
