"use client";

import { useState } from "react";
import { BanIcon } from "@/components/icons/ban-icon";
import { firstName } from "@/lib/utils/messages";
import { BlockDialog } from "./block-dialog";
import { useBlockToggle } from "./use-block-toggle";

type BlockContactButtonProps = {
  person: { id: string; name: string };
  blockedByMe: boolean;
};

export function BlockContactButton({
  person,
  blockedByMe,
}: BlockContactButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const { pending, setBlocked } = useBlockToggle(person);
  const first = firstName(person.name);

  return (
    <section className="border-t border-line px-4 py-4">
      <button
        type="button"
        disabled={pending}
        onClick={() => (blockedByMe ? setBlocked(false) : setConfirming(true))}
        className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left text-base font-medium text-danger-text transition-colors duration-150 hover:bg-danger/8 disabled:opacity-50"
      >
        <span className="inline-grid size-9 place-items-center">
          <BanIcon size={18} />
        </span>
        {blockedByMe ? `Unblock ${first}` : `Block ${first}`}
      </button>
      {confirming ? (
        <BlockDialog
          name={person.name}
          pending={pending}
          onClose={() => setConfirming(false)}
          onConfirm={() => setBlocked(true, () => setConfirming(false))}
        />
      ) : null}
    </section>
  );
}
