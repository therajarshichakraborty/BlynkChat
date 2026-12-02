import type { ChatSummary } from "@/types/conversation";
import type { MessageView } from "@/types/message";

function previewOf(chat: ChatSummary, message: MessageView, meId: string) {
  const fromMe = message.sender?.id === meId;
  if (message.deleted)
    return {
      kind: "deleted" as const,
      text: "This message was deleted",
      author: null,
      fromMe,
    };
  const author =
    chat.kind === "direct" || message.kind === "system"
      ? null
      : fromMe
        ? "You"
        : (message.sender?.name.split(" ")[0] ?? null);
  return { kind: message.kind, text: message.body, author, fromMe };
}

export function applyIncomingMessage(
  chats: ChatSummary[],
  message: MessageView,
  meId: string,
  activeId: string | null,
): ChatSummary[] | null {
  const chat = chats.find((item) => item.id === message.conversationId);
  if (!chat) return null;
  const counts =
    message.sender !== null &&
    message.sender.id !== meId &&
    chat.id !== activeId;
  const updated: ChatSummary = {
    ...chat,
    preview: previewOf(chat, message, meId),
    lastActivityAt: message.createdAt,
    unread: counts ? chat.unread + 1 : chat.unread,
  };
  return [updated, ...chats.filter((item) => item.id !== chat.id)];
}
