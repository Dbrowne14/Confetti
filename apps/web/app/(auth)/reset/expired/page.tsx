import Link from "next/link";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { StatusSeal } from "@/components/auth/StatusSeal";
import { FootLink } from "@/components/auth/FootLink";
import { FormSubmitButton } from "@/components/auth/FormSubmitButton";
import { buttonStyles } from "@/components/auth/authStyles";
import { sendNewResetLink } from "@/lib/actions/auth/requestPasswordReset";
import { getPendingReset } from "@/lib/auth/flowCookies";

export default async function ResetExpiredPage() {
  // On the device that asked for the link we can resend straight away;
  // anywhere else, ask for the email first.
  const pending = await getPendingReset();

  return (
    <AuthScreen
      footer={
        <FootLink prompt="Remembered it?" href="/login" label="Back to log in" />
      }
    >
      <AuthHeading
        visual={<StatusSeal tone="pink" glyph="lock" />}
        title="This link has expired"
        subtitle="Reset links last 1 hour and can only be used once. Request a new one and we’ll send it straight over."
      />
      {pending ? (
        <form action={sendNewResetLink}>
          <FormSubmitButton pendingLabel="Sending…">Send a new link</FormSubmitButton>
        </form>
      ) : (
        <Link href="/forgot" className={buttonStyles.primary}>
          Send a new link
        </Link>
      )}
    </AuthScreen>
  );
}
