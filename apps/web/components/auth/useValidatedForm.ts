"use client";

import { useState } from "react";
import { fieldErrorId } from "./Field";

type Validators<F extends string> = Record<
  F,
  (values: Record<F, string>) => string | null
>;

// Client-side field validation that follows the handoff: errors appear on
// blur after the first edit, and for every field on submit. Server errors for
// a field show until that field is edited again. The Server Action still
// validates everything; this is only for fast feedback.
export const useValidatedForm = <F extends string>(
  validators: Validators<F>,
  initialValues: Record<F, string>,
  serverState: { fieldErrors?: Partial<Record<F, string>>; at?: number },
) => {
  const fields = Object.keys(validators) as F[];
  const [values, setValues] = useState(initialValues);
  const [edited, setEdited] = useState<Partial<Record<F, boolean>>>({});
  const [blurred, setBlurred] = useState<Partial<Record<F, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);

  // Server errors are dismissed per field once it's edited after the response.
  const [responseAt, setResponseAt] = useState(serverState.at);
  const [dismissed, setDismissed] = useState<Partial<Record<F, boolean>>>({});
  if (serverState.at !== responseAt) {
    setResponseAt(serverState.at);
    setDismissed({});
  }

  const clientError = (field: F) =>
    submitted || (edited[field] && blurred[field])
      ? validators[field](values)
      : null;

  const errorFor = (field: F): string | null =>
    clientError(field) ??
    (dismissed[field] ? null : (serverState.fieldErrors?.[field] ?? null));

  const bind = (field: F, describedBy?: string) => {
    const error = errorFor(field);
    return {
      id: field,
      name: field,
      value: values[field],
      onChange: (event: { target: { value: string } }) => {
        const { value } = event.target;
        setValues((current) => ({ ...current, [field]: value }));
        setEdited((current) => ({ ...current, [field]: true }));
        setDismissed((current) => ({ ...current, [field]: true }));
      },
      onBlur: () => setBlurred((current) => ({ ...current, [field]: true })),
      "aria-invalid": error !== null ? true : undefined,
      "aria-describedby":
        [error ? fieldErrorId(field) : null, describedBy]
          .filter(Boolean)
          .join(" ") || undefined,
    };
  };

  // Call before submitting; returns false (and reveals errors) if invalid.
  const validateAll = () => {
    setSubmitted(true);
    return fields.every((field) => validators[field](values) === null);
  };

  const isValid = fields.every((field) => validators[field](values) === null);

  return { values, setValues, bind, errorFor, validateAll, isValid };
};
