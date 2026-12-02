"use client";

import { useBlockToggle } from "./use-block-toggle";

type UnblockInlineButtonProps = {
  person: { id: string; name: string };
};

export function UnblockInlineButton({ person }: UnblockInlineButtonProps) {
  const { pending, setBlocked } = useBlockToggle(person);
  return (
    <button
      type="button"
      disabled={pending}
      aria-busy={pending}
      onClick={() => setBlocked(false)}
      className="font-medium text-accent-text underline-offset-2 hover:underline disabled:opacity-50"
    >
      Unblock
    </button>
  );
}
