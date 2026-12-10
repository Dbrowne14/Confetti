import { LoginForm } from "@/components/auth/LoginForm";
import { redirectIfSignedIn } from "@/lib/auth/session";

const notices = {
  deleted: {
    tone: "success",
    message: "Your account and all its data have been deleted.",
  },
  "link-invalid": {
    tone: "error",
    message:
      "That link has expired or was already used. Log in to send a new one.",
  },
} as const;

export default async function LoginPage({
  searchParams,
}: PageProps<"/login">) {
  await redirectIfSignedIn();
  const { notice } = await searchParams;
  const key = typeof notice === "string" ? notice : undefined;

  return (
    <LoginForm
      notice={key && key in notices ? notices[key as keyof typeof notices] : undefined}
    />
  );
}
