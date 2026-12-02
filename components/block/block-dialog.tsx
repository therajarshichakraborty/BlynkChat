"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { firstName } from "@/lib/utils/messages";

type BlockDialogProps = {
  name: string;
  pending: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export function BlockDialog({
  name,
  pending,
  onConfirm,
  onClose,
}: BlockDialogProps) {
  const first = firstName(name);
  return (
    <Dialog labelledBy="block-title" onClose={onClose} dismissible={!pending}>
      <DialogHeader
        id="block-title"
        title={`Block ${first}?`}
        description={`${first} won't be able to message you or see when you're online. They'll see that you blocked them in your chat.`}
        onClose={onClose}
        closeDisabled={pending}
      />
      <DialogFooter className="justify-end">
        <Button
          variant="outline"
          shape="rounded"
          onClick={onClose}
          disabled={pending}
        >
          Cancel
        </Button>
        <Button
          variant="danger"
          shape="rounded"
          onClick={onConfirm}
          disabled={pending}
          aria-busy={pending}
        >
          {pending ? <Spinner /> : null}
          Block
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
