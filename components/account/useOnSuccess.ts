"use client";

import { useEffect, useRef } from "react";
import { FormState } from "@/lib/actions/formState";

// Calls `onSuccess` once per successful Server Action response. The guard
// matters because sheets keep their content mounted while they slide out.
export const useOnSuccess = (
  state: FormState,
  onSuccess: (message: string) => void,
) => {
  const handledAt = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!state.success || state.at === handledAt.current) return;
    handledAt.current = state.at;
    onSuccess(state.success);
  }, [state, onSuccess]);
};
