// Result of the birthday and circle Server Actions.
export type ActionResult =
  | { success: true; error: null }
  | { success: false; error: string };
