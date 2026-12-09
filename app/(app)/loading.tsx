import { Spinner } from "@/components/auth/Spinner";

// Shown while a signed-in page loads its data.
export default function Loading() {
  return (
    <main
      aria-busy="true"
      className="mx-auto flex w-full max-w-280 flex-1 items-center justify-center px-4 py-16 text-confetti-muted"
    >
      <span role="status" className="flex items-center gap-3 text-[15px]">
        <Spinner />
        Loading…
      </span>
    </main>
  );
}
