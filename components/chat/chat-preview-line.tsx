import { cn } from "@/lib/utils/cn";
import type { ChatSummary } from "@/types/conversation";

type ChatPreviewLineProps = {
  chat: ChatSummary;
  typingLabel?: string;
};

export function ChatPreviewLine({ chat, typingLabel }: ChatPreviewLineProps) {
  if (typingLabel) {
    return (
      <span className="truncate font-medium text-accent-text">
        {typingLabel}
      </span>
    );
  }

  const { preview } = chat;
  if (!preview) {
    return <span className="truncate text-muted">No messages yet</span>;
  }

  return (
    <span
      className={cn(
        "min-w-0 truncate text-muted",
        chat.unread > 0 && "text-fg",
        preview.kind === "deleted" && "italic",
      )}
    >
      {preview.author ? `${preview.author}: ` : ""}
      {preview.text}
    </span>
  );
}
