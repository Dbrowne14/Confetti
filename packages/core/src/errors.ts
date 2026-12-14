// User-facing messages for saving birthdays and circles, shared by the web
// Server Actions and the mobile app. Raw database messages are logged, never
// shown.

export const SESSION_ENDED = "Your session has ended. Log in again.";
export const GENERIC_ERROR = "Something went wrong. Please try again.";
export const OFFLINE_ERROR = "Can’t reach Confetti. Check your internet connection and try again.";
export const PERSON_GONE = "That birthday no longer exists. Refresh and try again.";
export const CIRCLE_GONE = "That circle no longer exists. Refresh and try again.";
export const DUPLICATE_CIRCLE = "You already have a circle with this name.";
export const CIRCLE_GONE_CHOOSE = "That circle no longer exists. Choose another.";
export const NO_ONE_PICKED = "Pick at least one person to add.";

export type SaveFailure = { success: false; error: string };

// The result of saving: success, or a message to show.
export type SaveResult = { success: true; error: null } | SaveFailure;

export const saved = (): SaveResult => ({ success: true, error: null });

// Saving something new that the caller goes on to use (a new circle, then
// its "add people" step): success carries the new row's id.
export type CreatedResult = { success: true; error: null; id: number } | SaveFailure;

export const created = (id: number): CreatedResult => ({ success: true, error: null, id });

export const failed = (error: string): SaveFailure => ({ success: false, error });

// A message for a Postgres error code, or null when the caller should log the
// error and show GENERIC_ERROR. `messages` tailors the constraint cases.
export const describeDatabaseError = (
  code: string | undefined,
  messages: { duplicate?: string; foreignKey?: string } = {},
): string | null => {
  switch (code) {
    case "23505": // unique_violation
      return messages.duplicate ?? null;
    case "23503": // foreign_key_violation
      return messages.foreignKey ?? "Something this refers to no longer exists. Refresh and try again.";
    case "23514": // check_violation
    case "22P02": // invalid_text_representation
      return "Some details aren’t valid. Check them and try again.";
    default:
      return null;
  }
};
