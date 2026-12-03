import { ChipButton } from "@/components/ui/chip-button";
import { chatFilters } from "@/lib/utils/chat-filters";
import type { ChatFilter } from "@/types/conversation";

type ChatFiltersProps = {
  active: ChatFilter;
  unreadCount: number;
  onSelect: (filter: ChatFilter) => void;
};

export function ChatFilters({
  active,
  unreadCount,
  onSelect,
}: ChatFiltersProps) {
  return (
    <nav
      aria-label="Filter chats"
      className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none]"
    >
      <ul className="flex gap-2">
        {chatFilters.map((filter) => (
          <li key={filter.value}>
            <ChipButton
              active={filter.value === active}
              count={filter.value === "unread" ? unreadCount : undefined}
              onClick={() => onSelect(filter.value)}
            >
              {filter.label}
            </ChipButton>
          </li>
        ))}
      </ul>
    </nav>
  );
}
