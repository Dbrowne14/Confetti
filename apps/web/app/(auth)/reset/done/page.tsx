import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { StatusSeal } from "@/components/auth/StatusSeal";
import { buttonStyles } from "@/components/auth/authStyles";
import { getSessionUserId } from "@/lib/auth/session";

export default async function ResetDonePage() {
  if (!(await getSessionUserId())) redirect("/login");

  return (
    <AuthScreen>
      <AuthHeading
        visual={<StatusSeal tone="green" glyph="check" />}
        title="Password updated"
        subtitle="You’re logged in on this device. For safety, we’ve logged you out everywhere else."
      />
      <Link href="/" className={buttonStyles.primary}>
        Continue to Confetti
      </Link>
    </AuthScreen>
  );
}
