import Link from "next/link";
import { Avatar } from "@/components/account/Avatar";

// Opens Account. Rendered once per breakpoint by the shared Header.
export const AccountButton = ({
  initials,
  className = "",
}: {
  initials: string;
  className?: string;
}) => (
  <Link
    href="/account"
    aria-label="Account"
    className={`size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-confetti-ink ${className}`}
  >
    <Avatar initials={initials} size="sm" />
  </Link>
);
