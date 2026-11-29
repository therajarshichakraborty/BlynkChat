"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LogOutIcon } from "@/components/icons/log-out-icon";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  const { show } = useToast();
  const [pending, startTransition] = useTransition();

  function signOut() {
    startTransition(async () => {
      const { error } = await authClient.signOut();
      if (error) {
        show(error.message ?? "Could not log out. Try again.");
        return;
      }
      router.replace("/login");
      router.refresh();
    });
  }

  return (
    <Button
      variant="outline"
      onClick={signOut}
      disabled={pending}
      aria-busy={pending}
    >
      {pending ? <Spinner /> : <LogOutIcon size={17} />}
      Log out
    </Button>
  );
}
