import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { StatusSeal } from "@/components/auth/StatusSeal";
import { buttonStyles } from "@/components/auth/authStyles";
import { getSessionUserId } from "@/lib/auth/session";

export default async function VerifiedPage() {
  if (!(await getSessionUserId())) redirect("/login");

  return (
    <AuthScreen>
      <AuthHeading
        visual={<StatusSeal tone="green" glyph="check" />}
        title="You’re verified"
        subtitle="Your email is confirmed and your account is ready. Time to add the first birthday."
      />
      <Link href="/" className={buttonStyles.primary}>
        Continue to Confetti
      </Link>
    </AuthScreen>
  );
}
