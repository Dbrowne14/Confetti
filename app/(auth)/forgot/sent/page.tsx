import { redirect } from "next/navigation";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { StatusSeal } from "@/components/auth/StatusSeal";
import { FootLink } from "@/components/auth/FootLink";
import { ResendButton } from "@/components/auth/ResendButton";
import { resendPasswordReset } from "@/lib/actions/auth/requestPasswordReset";
import { cooldownFrom, getPendingReset } from "@/lib/auth/flowCookies";
import { redirectIfSignedIn } from "@/lib/auth/session";

// Reads the same whether or not the account exists.
export default async function ResetSentPage() {
  await redirectIfSignedIn();
  const pending = await getPendingReset();
  if (!pending) redirect("/forgot");

  return (
    <AuthScreen
      back={{ href: "/forgot", label: "Back to reset your password" }}
      footer={
        <FootLink prompt="Remembered it?" href="/login" label="Back to log in" />
      }
    >
      <AuthHeading
        visual={<StatusSeal tone="yellow" glyph="envelope" />}
        title="Check your inbox"
        subtitle={
          <>
            If there’s an account for{" "}
            <strong className="font-bold break-all text-confetti-ink">
              {pending.email}
            </strong>
            , a reset link is on its way. It expires in 1 hour.
          </>
        }
      />
      <ResendButton
        action={resendPasswordReset}
        label="Resend link"
        initialCooldown={cooldownFrom(pending.sentAt)}
      />
    </AuthScreen>
  );
}
