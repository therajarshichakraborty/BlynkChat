import type { Route } from "next";
import { FilterIcon } from "@/components/icons/filter-icon";
import { SquarePenIcon } from "@/components/icons/square-pen-icon";
import { IconLink } from "@/components/ui/icon-link";
import { chatListQuery } from "@/lib/utils/chat-filters";
import { cn } from "@/lib/utils/cn";
import type { ChatFilter } from "@/types/conversation";

type ChatListHeaderProps = {
  filter: ChatFilter;
  pathname: string;
  query: string;
};

export function ChatListHeader({
  filter,
  pathname,
  query,
}: ChatListHeaderProps) {
  const unreadOnly = filter === "unread";

  return (
    <div className="flex items-center gap-1">
      <h1 className="text-3xl font-semibold tracking-tight md:text-2xl">
        Chats
      </h1>
      <IconLink
        href={
          `${pathname}${chatListQuery(unreadOnly ? "all" : "unread", query)}` as Route
        }
        label={unreadOnly ? "Show all chats" : "Show unread only"}
        className={cn(
          "ml-auto",
          unreadOnly && "bg-accent-soft text-accent-text",
        )}
      >
        <FilterIcon size={19} />
      </IconLink>
      <IconLink href="/groups/new" label="New group" variant="outline">
        <SquarePenIcon size={19} />
      </IconLink>
    </div>
  );
}
