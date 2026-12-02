"use client";

import { UnblockInlineButton } from "@/components/block/unblock-inline-button";
import { PencilIcon } from "@/components/icons/pencil-icon";
import { ReplyIcon } from "@/components/icons/reply-icon";
import { firstName, messageSnippet } from "@/lib/utils/messages";
import type { ConversationView } from "@/types/conversation";
import { Composer } from "./composer";
import { ComposerBanner } from "./composer-banner";
import { ComposerNotice } from "./composer-notice";
import { useConversation } from "./conversation-provider";

function lockedNotice(conversation: ConversationView) {
  const name = conversation.peer?.name ?? conversation.title;
  if (conversation.blocked === "by-me" && conversation.peer)
    return (
      <ComposerNotice
        text={`You blocked ${firstName(name)}.`}
        action={<UnblockInlineButton person={conversation.peer} />}
      />
    );
  if (conversation.blocked === "by-them")
    return (
      <ComposerNotice
        text={`You are blocked by ${name}. You can't send messages to this chat.`}
      />
    );
  return <ComposerNotice text="You can't send messages here." />;
}

export function ConversationComposer() {
  const {
    conversation,
    me,
    replyingTo,
    setReplyingTo,
    editing,
    setEditing,
    send,
    saveEdit,
    signalTyping,
  } = useConversation();

  if (!conversation.canPost) return lockedNotice(conversation);

  const placeholder =
    conversation.kind === "direct"
      ? `Message ${firstName(conversation.title)}…`
      : `Message ${conversation.title}…`;

  const banner = editing ? (
    <ComposerBanner
      icon={<PencilIcon size={18} />}
      title="Edit message"
      text={editing.body}
      onCancel={() => setEditing(null)}
    />
  ) : replyingTo ? (
    <ComposerBanner
      icon={<ReplyIcon size={18} />}
      title={`Replying to ${replyingTo.sender?.id === me.id ? "yourself" : (replyingTo.sender?.name ?? "message")}`}
      text={messageSnippet(replyingTo)}
      onCancel={() => setReplyingTo(null)}
    />
  ) : null;

  return (
    <Composer
      key={editing?.id ?? "compose"}
      placeholder={placeholder}
      initialValue={editing?.body ?? ""}
      banner={banner}
      onCancel={
        editing
          ? () => setEditing(null)
          : replyingTo
            ? () => setReplyingTo(null)
            : undefined
      }
      onTyping={editing ? undefined : signalTyping}
      onSend={(body) => (editing ? saveEdit(editing.id, body) : send(body))}
    />
  );
}
