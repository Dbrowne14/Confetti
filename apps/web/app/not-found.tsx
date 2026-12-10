import Link from "next/link";
import { buttonStyles } from "@/components/auth/authStyles";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <h1 className="font-serif text-3xl leading-tight font-semibold tracking-tight text-confetti-ink">
        Page not found
      </h1>
      <p className="text-[15px] text-confetti-muted">
        That page doesn’t exist. It may have moved.
      </p>
      <Link href="/" className={`${buttonStyles.primary} mt-2`}>
        Go to Calendar
      </Link>
    </main>
  );
}
