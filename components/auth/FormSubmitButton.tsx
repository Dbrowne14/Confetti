"use client";

import { ComponentProps } from "react";
import { useFormStatus } from "react-dom";
import { SubmitButton } from "./SubmitButton";

// SubmitButton for plain <form action={serverAction}> forms rendered by
// Server Components: reads the pending state from the enclosing form.
export const FormSubmitButton = (
  props: Omit<ComponentProps<typeof SubmitButton>, "pending">,
) => {
  const { pending } = useFormStatus();
  return <SubmitButton {...props} pending={pending} />;
};
