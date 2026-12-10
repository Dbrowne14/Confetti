"use client";

import { ErrorState } from "@/components/ui/ErrorState";

// Errors inside a signed-in page: the header and nav stay usable.
export default function AppError(props: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return <ErrorState {...props} />;
}
