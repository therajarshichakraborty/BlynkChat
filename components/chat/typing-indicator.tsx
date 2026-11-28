import { Avatar } from "@/components/ui/avatar";
import type { Tone } from "@/types/tone";

type TypingIndicatorProps = {
  name: string;
  initials: string;
  tone: Tone;
};

export function TypingIndicator({
  name,
  initials,
  tone,
}: TypingIndicatorProps) {
  return (
    <li className="flex animate-rise items-end gap-2.5" aria-live="polite">
      <Avatar initials={initials} tone={tone} size="md" />
      <span className="inline-flex h-10 items-center gap-1 rounded-2xl rounded-tl-md border border-line bg-card px-4 shadow-xs">
        <span className="sr-only">{name} is typing</span>
        <span className="size-1.5 animate-typing rounded-full bg-muted" />
        <span className="size-1.5 animate-typing rounded-full bg-muted [animation-delay:160ms]" />
        <span className="size-1.5 animate-typing rounded-full bg-muted [animation-delay:320ms]" />
      </span>
    </li>
  );
}
