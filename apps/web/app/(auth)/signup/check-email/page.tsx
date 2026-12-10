import { redirect } from "next/navigation";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { StatusSeal } from "@/components/auth/StatusSeal";
import { FootLink } from "@/components/auth/FootLink";
import { ResendButton } from "@/components/auth/ResendButton";
import { resendVerification } from "@/lib/actions/auth/resendVerification";
import { cooldownFrom, getPendingSignup } from "@/lib/auth/flowCookies";
import { redirectIfSignedIn } from "@/lib/auth/session";

// "Open email app" is mobile-native only (Expo Linking), so it's omitted on web.
export default async function CheckEmailPage() {
  await redirectIfSignedIn();
  const pending = await getPendingSignup();
  if (!pending) redirect("/signup");

  return (
    <AuthScreen
      back={{ href: "/signup?change=1", label: "Back to create account" }}
      footer={
        <FootLink
          prompt="Wrong address?"
          href="/signup?change=1"
          label="Change email"
        />
      }
    >
      <AuthHeading
        visual={<StatusSeal tone="blue" glyph="envelope" />}
        title="Check your inbox"
        subtitle={
          <>
            We sent a verification link to{" "}
            <strong className="font-bold break-all text-confetti-ink">
              {pending.email}
            </strong>
            . Tap it to finish setting up your account.
          </>
        }
      />
      <ResendButton
        action={resendVerification}
        label="Resend email"
        initialCooldown={cooldownFrom(pending.sentAt)}
      />
    </AuthScreen>
  );
}
