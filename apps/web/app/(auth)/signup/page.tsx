import { SignupForm } from "@/components/auth/SignupForm";
import { redirectIfSignedIn } from "@/lib/auth/session";
import { getPendingSignup } from "@/lib/auth/flowCookies";

export default async function SignupPage({
  searchParams,
}: PageProps<"/signup">) {
  await redirectIfSignedIn();
  const { change } = await searchParams;

  // "Change email" returns here with the name and email kept (never the password).
  const pending = change ? await getPendingSignup() : null;

  return (
    <SignupForm defaultName={pending?.name} defaultEmail={pending?.email} />
  );
}
