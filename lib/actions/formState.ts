// Shape returned by the auth and account Server Actions to useActionState.
export type FormState<Field extends string = string> = {
  // Shown in a banner (login) or near the button.
  formError?: string;
  // Shown under the field they belong to.
  fieldErrors?: Partial<Record<Field, string>>;
  // Confirmation message, e.g. after resending an email.
  success?: string;
  // Changes on every response so effects can react to a repeat result.
  at?: number;
};

export const initialFormState: FormState = {};
