import { FilterIcon } from "@/components/icons/filter-icon";
import { SquarePenIcon } from "@/components/icons/square-pen-icon";
import { IconButton } from "@/components/ui/icon-button";
import { IconLink } from "@/components/ui/icon-link";
import { cn } from "@/lib/utils/cn";
import type { ChatFilter } from "@/types/conversation";

type ChatListHeaderProps = {
  filter: ChatFilter;
  onFilter: (filter: ChatFilter) => void;
};

export function ChatListHeader({ filter, onFilter }: ChatListHeaderProps) {
  const unreadOnly = filter === "unread";

  return (
    <div className="flex items-center gap-1">
      <h1 className="text-3xl font-semibold tracking-tight md:text-2xl">
        Chats
      </h1>
      <IconButton
        label={unreadOnly ? "Show all chats" : "Show unread only"}
        aria-pressed={unreadOnly}
        onClick={() => onFilter(unreadOnly ? "all" : "unread")}
        className={cn(
          "ml-auto",
          unreadOnly && "bg-accent-soft text-accent-text",
        )}
      >
        <FilterIcon size={19} />
      </IconButton>
      <IconLink href="/groups/new" label="New group" variant="outline">
        <SquarePenIcon size={19} />
      </IconLink>
    </div>
  );
}
