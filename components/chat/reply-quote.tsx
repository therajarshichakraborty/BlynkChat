import { cn } from "@/lib/utils/cn";
import type { ReplyView } from "@/types/message";

type ReplyQuoteProps = {
  reply: Pick<ReplyView, "author" | "text">;
  outgoing: boolean;
  onClick?: () => void;
};

export function ReplyQuote({ reply, outgoing, onClick }: ReplyQuoteProps) {
  const classes = cn(
    "flex flex-col rounded-lg border-l-2 px-3 py-1.5 text-left text-sm transition-colors duration-200",
    outgoing
      ? "border-on-bubble-out/40 bg-on-bubble-out/8 hover:bg-on-bubble-out/12"
      : "border-fg/40 bg-card/70 hover:bg-card",
  );
  const content = (
    <>
      <span className={cn("font-semibold", !outgoing && "text-accent-text")}>
        {reply.author}
      </span>
      <span
        className={cn(
          "line-clamp-2",
          outgoing ? "text-bubble-out-meta" : "text-muted",
        )}
      >
        {reply.text}
      </span>
    </>
  );
  return onClick ? (
    <button type="button" onClick={onClick} className={classes}>
      {content}
    </button>
  ) : (
    <blockquote className={classes}>{content}</blockquote>
  );
}
