import { cn } from "@/lib/utils/cn";
import { firstName } from "@/lib/utils/messages";
import {
  fontClasses,
  gradientClasses,
  inkClass,
} from "@/lib/utils/story-style";
import type { StoryReplyView } from "@/types/story";

type StoryReplyCardProps = {
  story: StoryReplyView;
  outgoing: boolean;
};

export function StoryReplyCard({ story, outgoing }: StoryReplyCardProps) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={cn(
          "grid h-20 w-13 shrink-0 place-items-center overflow-hidden rounded-xl p-1.5 shadow-sm ring-1 ring-black/5",
          story.available
            ? cn(gradientClasses[story.gradient], inkClass(story.gradient))
            : "bg-raised",
        )}
        aria-hidden="true"
      >
        {story.available ? (
          <span
            className={cn(
              "line-clamp-5 text-center text-[8px] leading-tight break-words text-(--story-ink)",
              fontClasses[story.font],
            )}
          >
            {story.text}
          </span>
        ) : null}
      </span>
      <span
        className={cn(
          "text-xs",
          outgoing ? "text-bubble-out-meta" : "text-muted",
        )}
      >
        {outgoing
          ? `You replied to ${firstName(story.author)}'s story`
          : "Replied to your story"}
        {story.available ? null : (
          <span className="block italic">Story no longer available</span>
        )}
      </span>
    </div>
  );
}
