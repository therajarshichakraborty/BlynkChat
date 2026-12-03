import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";
import { redirectIfSignedIn } from "@/lib/server/session";
import { safeRedirect } from "@/lib/utils/safe-redirect";

export const metadata: Metadata = {
  title: "Log in",
  description:
    "Log in to BlynkChat to pick up your conversations where you left off.",
};

type LoginPageProps = {
  searchParams: Promise<{ reset?: string; next?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { reset, next } = await searchParams;
  const redirectTo = safeRedirect(next);
  await redirectIfSignedIn(redirectTo);

  return (
    <AuthCard
      eyebrow="Your chats are waiting"
      title="Welcome back"
      description="Log in with your email or username to pick up your conversations."
      panel="login"
      footer={
        <>
          New to BlynkChat?{" "}
          <Link
            href="/signup"
            className="font-medium text-fg underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      {reset ? (
        <p
          role="status"
          className="mb-5 rounded-md bg-success-soft px-3 py-2.5 text-sm text-success-text"
        >
          Your password was updated. Log in with your new password.
        </p>
      ) : null}
      <LoginForm redirectTo={redirectTo} />
    </AuthCard>
  );
}
