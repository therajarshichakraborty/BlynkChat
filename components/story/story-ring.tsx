import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils/cn";
import type { SenderView } from "@/types/message";

type StoryRingProps = {
  person: SenderView;
  unseen: boolean;
  size?: "lg" | "xl";
  className?: string;
};

export function StoryRing({
  person,
  unseen,
  size = "xl",
  className,
}: StoryRingProps) {
  return (
    <span
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full p-[2.5px] transition-[background] duration-300",
        unseen
          ? "bg-[conic-gradient(from_210deg,#f9ce34,#ee2a7b,#6228d7,#1fa2ff,#f9ce34)]"
          : "bg-line-strong",
        className,
      )}
    >
      <span className="rounded-full bg-bg p-[2.5px]">
        <Avatar
          initials={person.initials}
          tone={person.tone}
          image={person.image}
          size={size}
        />
      </span>
    </span>
  );
}
