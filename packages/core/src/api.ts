// Contracts for the few web endpoints the mobile app calls. Everything else
// goes straight to Supabase (with RLS); these exist only where a server-only
// secret is needed.

// POST, with "Authorization: Bearer <access token>" and a JSON body.
export const ACCOUNT_DELETE_PATH = "/api/account/delete";

export type AccountDeletionRequest = { password: string };

export type AccountDeletionResponse =
  | { ok: true }
  | { ok: false; error: string; field?: "password" };
