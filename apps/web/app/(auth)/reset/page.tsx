import { redirect } from "next/navigation";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { getSessionUserId } from "@/lib/auth/session";
import { hasRecoveryFlag } from "@/lib/auth/flowCookies";

export default async function ResetPage() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/reset/expired");
  // Signed in normally (not from a reset link): use Change password instead.
  if (!(await hasRecoveryFlag())) redirect("/account?panel=password");

  return <ResetPasswordForm />;
}
