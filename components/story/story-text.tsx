import { cn } from "@/lib/utils/cn";
import {
  fontClasses,
  mentionSplitter,
  storyTextSize,
} from "@/lib/utils/story-style";
import type { StoryAlign, StoryFont } from "@/types/story";

type StoryTextProps = {
  text: string;
  font: StoryFont;
  align: StoryAlign;
  mentions?: string[];
  compact?: boolean;
  className?: string;
};

export function StoryText({
  text,
  font,
  align,
  mentions,
  compact = false,
  className,
}: StoryTextProps) {
  const known = mentions
    ? new Set(mentions.map((name) => name.toLowerCase()))
    : null;
  const parts = text.split(mentionSplitter);
  return (
    <p
      className={cn(
        "w-full leading-[1.18] text-balance break-words whitespace-pre-wrap text-(--story-ink) [text-shadow:var(--story-shadow)]",
        fontClasses[font],
        storyTextSize(text, compact),
        align === "center" ? "text-center" : "text-left",
        className,
      )}
    >
      {parts.map((part, index) => {
        const mention =
          index % 2 === 1 &&
          (known === null || known.has(part.slice(1).toLowerCase()));
        return mention ? (
          <span
            key={index}
            className="rounded-md bg-(--story-mark) px-1 [box-decoration-break:clone]"
          >
            {part}
          </span>
        ) : (
          <span key={index}>{part}</span>
        );
      })}
    </p>
  );
}
