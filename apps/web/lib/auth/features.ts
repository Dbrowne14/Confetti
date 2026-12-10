import "server-only";

// Account deletion stays off until the schema, RLS and cascade review is done.
// Turn on by setting ACCOUNT_DELETION_ENABLED=true (server-only) once approved.
// It also needs SUPABASE_SECRET_KEY.
export const isAccountDeletionEnabled = () =>
  process.env.ACCOUNT_DELETION_ENABLED === "true" &&
  Boolean(process.env.SUPABASE_SECRET_KEY);
