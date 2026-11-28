"use client";

import { CopyIcon } from "@/components/icons/copy-icon";
import { MoreHorizontalIcon } from "@/components/icons/more-horizontal-icon";
import { PencilIcon } from "@/components/icons/pencil-icon";
import { RefreshIcon } from "@/components/icons/refresh-icon";
import { ReplyIcon } from "@/components/icons/reply-icon";
import { TrashIcon } from "@/components/icons/trash-icon";
import { cn } from "@/lib/utils/cn";
import { ActionMenu, type MenuItem } from "./action-menu";
import { useConversation } from "./conversation-provider";
import type { ThreadMessage } from "./thread-state";

const editWindowMs = 15 * 60 * 1000;
const deleteWindowMs = 60 * 60 * 1000;

type MessageActionsProps = {
  message: ThreadMessage;
  outgoing: boolean;
};

function within(createdAt: string, windowMs: number) {
  return Date.now() - Date.parse(createdAt) < windowMs;
}

export function MessageActions({ message, outgoing }: MessageActionsProps) {
  const {
    conversation,
    setReplyingTo,
    setEditing,
    remove,
    retry,
    dispatch,
    notify,
  } = useConversation();
  const admin =
    conversation.myRole !== "member" && conversation.kind !== "direct";

  if (message.pending === "sending") return null;

  if (message.pending === "failed") {
    return (
      <ActionMenu
        label="Message not sent"
        icon={<RefreshIcon size={16} />}
        className="self-center"
        items={[
          {
            label: "Try again",
            icon: <RefreshIcon size={16} />,
            onSelect: () => retry(message),
          },
          {
            label: "Discard",
            icon: <TrashIcon size={16} />,
            danger: true,
            onSelect: () =>
              dispatch({ type: "discard", clientId: message.clientId ?? "" }),
          },
        ]}
      />
    );
  }

  const items: MenuItem[] = [];
  if (!message.deleted) {
    if (conversation.canPost) {
      items.push({
        label: "Reply",
        icon: <ReplyIcon size={16} />,
        onSelect: () => setReplyingTo(message),
      });
    }
    if (message.body) {
      items.push({
        label: "Copy text",
        icon: <CopyIcon size={16} />,
        onSelect: () => {
          navigator.clipboard.writeText(message.body).then(
            () => notify("Copied to clipboard", "success"),
            () => notify("Could not copy this message."),
          );
        },
      });
    }
    if (
      outgoing &&
      message.body &&
      message.kind === "text" &&
      within(message.createdAt, editWindowMs)
    ) {
      items.push({
        label: "Edit",
        icon: <PencilIcon size={16} />,
        onSelect: () => setEditing(message),
      });
    }
  }
  items.push({
    label: "Delete for me",
    icon: <TrashIcon size={16} />,
    danger: true,
    onSelect: () => remove(message.id, "me"),
  });
  if (
    !message.deleted &&
    ((outgoing && within(message.createdAt, deleteWindowMs)) || admin)
  ) {
    items.push({
      label: "Delete for everyone",
      icon: <TrashIcon size={16} />,
      danger: true,
      onSelect: () => remove(message.id, "everyone"),
    });
  }

  return (
    <div
      className={cn(
        "flex shrink-0 translate-y-0.5 items-center gap-0.5 self-center rounded-full border border-line bg-card/90 p-0.5 opacity-0 shadow-sm backdrop-blur-xl transition-[opacity,translate] duration-200 ease-smooth group-hover/message:translate-y-0 group-hover/message:opacity-100 focus-within:translate-y-0 focus-within:opacity-100 has-[[aria-expanded=true]]:translate-y-0 has-[[aria-expanded=true]]:opacity-100 [@media(hover:none)]:border-transparent [@media(hover:none)]:bg-transparent [@media(hover:none)]:opacity-100 [@media(hover:none)]:shadow-none",
        outgoing && "flex-row-reverse",
      )}
    >
      {!message.deleted && conversation.canPost ? (
        <button
          type="button"
          aria-label="Reply"
          title="Reply"
          onClick={() => setReplyingTo(message)}
          className="inline-grid size-8 place-items-center rounded-full text-muted transition-[background-color,color,scale] duration-150 hover:bg-raised hover:text-fg active:scale-90 max-md:hidden"
        >
          <ReplyIcon size={16} />
        </button>
      ) : null}
      <ActionMenu
        label="Message options"
        icon={<MoreHorizontalIcon size={18} />}
        items={items}
        align={outgoing ? "end" : "start"}
      />
    </div>
  );
}
