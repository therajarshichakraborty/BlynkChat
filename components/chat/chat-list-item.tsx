"use client";

import Link from "next/link";
import { useState } from "react";
import { useTimeZone } from "@/components/shell/time-zone";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { withSearch } from "@/lib/utils/chat-filters";
import { cn } from "@/lib/utils/cn";
import { listTimestamp } from "@/lib/utils/time";
import type { ChatSummary } from "@/types/conversation";
import { ChatPreviewLine } from "./chat-preview-line";

type ChatListItemProps = {
  chat: ChatSummary;
  active: boolean;
  search: string;
  typingLabel?: string;
};

export function ChatListItem({
  chat,
  active,
  search,
  typingLabel,
}: ChatListItemProps) {
  const timeZone = useTimeZone();
  const [warm, setWarm] = useState(false);
  const unread = chat.unread > 0;

  return (
    <li>
      <Link
        href={withSearch(chat.href, search)}
        prefetch={warm ? true : null}
        onPointerEnter={() => setWarm(true)}
        onTouchStart={() => setWarm(true)}
        onFocus={() => setWarm(true)}
        aria-current={active ? "page" : undefined}
        className={cn(
          "group/chat flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-[background-color,border-color,box-shadow] duration-200 ease-smooth active:bg-raised",
          active
            ? "border-line bg-card shadow-sm"
            : "border-transparent hover:bg-card/70 hover:shadow-xs",
        )}
      >
        <Avatar
          initials={chat.initials}
          tone={chat.tone}
          image={chat.image}
          size="lg"
          online={chat.online}
        />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center gap-2">
            <span
              className={cn(
                "truncate text-md",
                unread ? "font-semibold" : "font-medium",
              )}
            >
              {chat.title}
            </span>
            <time
              dateTime={chat.lastActivityAt}
              className={cn(
                "ml-auto shrink-0 text-xs tabular-nums",
                unread ? "font-medium text-accent-text" : "text-muted",
              )}
            >
              {listTimestamp(chat.lastActivityAt, timeZone)}
            </time>
          </span>
          <span className="flex items-center gap-2 text-base">
            <ChatPreviewLine chat={chat} typingLabel={typingLabel} />
            <span className="ml-auto shrink-0">
              {unread ? (
                <Badge
                  count={chat.unread}
                  tone="accent"
                  label="unread messages"
                />
              ) : null}
            </span>
          </span>
        </span>
      </Link>
    </li>
  );
}
