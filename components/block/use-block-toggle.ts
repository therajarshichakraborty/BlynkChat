"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useToast } from "@/components/ui/toast";
import { blockPerson, unblockPerson } from "@/lib/actions/blocks";
import { firstName } from "@/lib/utils/messages";

type BlockTarget = {
  id: string;
  name: string;
};

export function useBlockToggle(target: BlockTarget) {
  const router = useRouter();
  const { show } = useToast();
  const [pending, startTransition] = useTransition();

  function setBlocked(blocked: boolean, onDone?: () => void) {
    startTransition(async () => {
      const action = blocked ? blockPerson : unblockPerson;
      const result = await action({ userId: target.id });
      if (!result.ok) {
        show(result.error.message);
        return;
      }
      const name = firstName(target.name);
      show(blocked ? `${name} blocked` : `${name} unblocked`, "success");
      onDone?.();
      router.refresh();
    });
  }

  return { pending, setBlocked };
}
