import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils/cn";
import { firstName } from "@/lib/utils/messages";
import { clockLabel } from "@/lib/utils/time";
import type { DeliveryStatus } from "@/types/message";
import { MessageMeta } from "./message-meta";
import { ReplyQuote } from "./reply-quote";
import { StoryReplyCard } from "./story-reply-card";
import type { ThreadMessage } from "./thread-state";

type MessageBubbleProps = {
  message: ThreadMessage;
  outgoing: boolean;
  showAuthor: boolean;
  status?: DeliveryStatus;
  timeZone: string;
  highlighted?: boolean;
  actions?: ReactNode;
  onReplyClick?: (messageId: string) => void;
};

export function MessageBubble({
  message,
  outgoing,
  showAuthor,
  status,
  timeZone,
  highlighted = false,
  actions,
  onReplyClick,
}: MessageBubbleProps) {
  const author = message.sender;
  const meta = (
    <MessageMeta
      time={clockLabel(message.createdAt, timeZone)}
      dateTime={message.createdAt}
      status={status}
      edited={message.editedAt !== null && !message.deleted}
      outgoing={outgoing}
    />
  );

  return (
    <li
      id={`message-${message.id}`}
      className={cn(
        "group/message flex scroll-mt-20 items-start gap-2.5 rounded-2xl transition-colors duration-700",
        outgoing && "justify-end",
        highlighted && "bg-accent-soft",
      )}
    >
      {!outgoing && author ? (
        <Avatar
          initials={author.initials}
          tone={author.tone}
          image={author.image}
          size="md"
          className="mt-0.5"
        />
      ) : null}
      {outgoing ? actions : null}
      <div
        className={cn(
          "chat-bubble relative flex max-w-[min(85%,560px)] flex-col gap-1.5 rounded-2xl px-4 py-2.5 text-md leading-relaxed transition-opacity duration-300",
          outgoing
            ? "rounded-br-md bg-bubble-out text-on-bubble-out"
            : "rounded-tl-md bg-bubble text-fg",
          message.pending === "sending" && "animate-rise opacity-75",
          message.pending === "failed" && "ring-2 ring-danger",
        )}
      >
        {showAuthor && author ? (
          <span className="text-sm font-semibold text-accent-text">
            {firstName(author.name)}
          </span>
        ) : null}
        {message.story && !message.deleted ? (
          <StoryReplyCard story={message.story} outgoing={outgoing} />
        ) : null}
        {message.replyTo && !message.deleted ? (
          <ReplyQuote
            reply={message.replyTo}
            outgoing={outgoing}
            onClick={
              onReplyClick
                ? () => onReplyClick(message.replyTo?.id ?? "")
                : undefined
            }
          />
        ) : null}
        {message.deleted ? (
          <p
            className={cn(
              "italic",
              outgoing ? "text-bubble-out-meta" : "text-muted",
            )}
          >
            {outgoing ? "You deleted this message" : "This message was deleted"}
            <span className="float-right mt-1.5 ml-3 translate-y-1">
              {meta}
            </span>
          </p>
        ) : message.body ? (
          <p className="break-words whitespace-pre-wrap">
            {message.body}
            <span className="float-right mt-1.5 ml-3 translate-y-1">
              {meta}
            </span>
          </p>
        ) : (
          <span className="self-end px-1">{meta}</span>
        )}
      </div>
      {outgoing ? null : actions}
    </li>
  );
}
