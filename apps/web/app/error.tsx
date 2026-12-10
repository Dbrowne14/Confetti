"use client";

import { ErrorState } from "@/components/ui/ErrorState";

// Catches errors in the route-group layouts, e.g. when the signed-in shell
// can't load birthdays or circles.
export default function RootSegmentError(props: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return <ErrorState {...props} />;
}
