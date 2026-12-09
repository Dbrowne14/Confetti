import Link from "next/link";
import { textLink } from "./authStyles";

// "Don't have an account? Sign up"
export const FootLink = ({
  prompt,
  href,
  label,
}: {
  prompt: string;
  href: string;
  label: string;
}) => (
  <p className="flex flex-wrap items-center justify-center gap-x-1.5 text-[15px] text-confetti-muted">
    <span>{prompt}</span>
    <Link href={href} className={textLink}>
      {label}
    </Link>
  </p>
);
