import { CheckIcon } from "@/components/icons/check-icon";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils/cn";
import type { PersonView } from "@/types/conversation";

type PersonOptionProps = {
  person: PersonView;
  selected: boolean;
  disabled?: boolean;
  note?: string;
  onToggle: () => void;
};

export function PersonOption({
  person,
  selected,
  disabled = false,
  note,
  onToggle,
}: PersonOptionProps) {
  return (
    <li>
      <button
        type="button"
        role="checkbox"
        aria-checked={selected}
        disabled={disabled}
        onClick={onToggle}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-150 hover:bg-raised/70 disabled:opacity-50"
      >
        <Avatar
          initials={person.initials}
          tone={person.tone}
          image={person.image}
          size="lg"
        />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-md font-medium">{person.name}</span>
          <span className="truncate text-sm text-muted">
            {note ?? `@${person.username}`}
          </span>
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "inline-grid size-5.5 shrink-0 place-items-center rounded-full border transition-[background-color,border-color,scale] duration-200 ease-spring",
            selected
              ? "scale-100 border-accent-solid bg-accent-solid text-on-accent"
              : "scale-95 border-line-strong bg-card text-transparent",
          )}
        >
          <CheckIcon size={13} strokeWidth={3} />
        </span>
      </button>
    </li>
  );
}
