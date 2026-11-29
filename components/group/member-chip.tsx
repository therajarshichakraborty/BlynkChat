import { XIcon } from "@/components/icons/x-icon";
import { Avatar } from "@/components/ui/avatar";
import { firstName } from "@/lib/utils/messages";
import type { PersonView } from "@/types/conversation";

type MemberChipProps = {
  user: PersonView;
  onRemove: () => void;
};

export function MemberChip({ user, onRemove }: MemberChipProps) {
  const label = firstName(user.name);
  return (
    <li className="flex w-14 shrink-0 animate-pop flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        className="group/chip relative flex rounded-full"
      >
        <Avatar
          initials={user.initials}
          tone={user.tone}
          image={user.image}
          size="lg"
        />
        <span className="absolute -right-0.5 -bottom-0.5 inline-grid size-4.5 place-items-center rounded-full bg-fg text-bg ring-2 ring-card transition-transform duration-200 ease-spring group-hover/chip:scale-110">
          <XIcon size={10} strokeWidth={3} />
        </span>
      </button>
      <span className="w-full truncate text-center text-2xs text-muted">
        {label}
      </span>
    </li>
  );
}
