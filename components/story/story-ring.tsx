import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils/cn";
import type { SenderView } from "@/types/message";

type StoryRingProps = {
  person: SenderView;
  unseen: boolean;
  size?: "lg" | "xl";
  className?: string;
};

const frameSizes = {
  lg: "size-[54px]",
  xl: "size-[68px]",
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
        "relative grid aspect-square shrink-0 place-items-center rounded-full",
        frameSizes[size],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 rounded-full transition-opacity duration-300",
          unseen
            ? "bg-[conic-gradient(from_210deg,#a8322d,#d9822b,#e9b44c,#bd6544,#8a2526,#a8322d)]"
            : "bg-line-strong",
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "absolute rounded-full bg-bg",
          unseen ? "inset-[2.5px]" : "inset-[1.5px]",
        )}
      />
      <Avatar
        initials={person.initials}
        tone={person.tone}
        image={person.image}
        size={size}
        className="relative block leading-none"
      />
    </span>
  );
}
