import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { getPendingReset } from "@/lib/auth/flowCookies";

export default async function ForgotPage({ searchParams }: PageProps<"/forgot">) {
  const { email } = await searchParams;
  // Prefilled from Log in, or from an earlier request on this device.
  const defaultEmail =
    typeof email === "string" ? email : ((await getPendingReset())?.email ?? "");

  return <ForgotPasswordForm defaultEmail={defaultEmail} />;
}
