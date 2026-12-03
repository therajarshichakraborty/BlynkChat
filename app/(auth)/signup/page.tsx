import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { SignupForm } from "@/components/auth/signup-form";
import { redirectIfSignedIn } from "@/lib/server/session";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Create a free BlynkChat account for chats and groups.",
};

export default async function SignupPage() {
  await redirectIfSignedIn("/chats");
  return (
    <AuthCard
      eyebrow="Free forever · No card needed"
      title="Create your account"
      description="Pick a username and you are ready to chat in under a minute."
      panel="signup"
      panelSide="end"
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-fg underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthCard>
  );
}
