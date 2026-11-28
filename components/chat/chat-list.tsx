"use client";

import type { Route } from "next";
import { usePathname, useRouter } from "next/navigation";
import { startTransition, useEffect, useRef, useState, useTransition } from "react";
import { PinIcon } from "@/components/icons/pin-icon";
import { SearchIcon } from "@/components/icons/search-icon";
import { EmptyState } from "@/components/ui/empty-state";
import { loadChatList } from "@/lib/actions/chats";
import { useTypingMap } from "@/lib/hooks/use-typing-map";
import { useRealtime } from "@/lib/realtime-client";
import { typingLabel } from "@/lib/utils/typing";
import { chatListQuery } from "@/lib/utils/chat-filters";
import { cn } from "@/lib/utils/cn";
import type { ChatFilter, ChatSummary, PersonView } from "@/types/conversation";
import { ChatFilters } from "./chat-filters";
import { ChatListHeader } from "./chat-list-header";
import { ChatListItem } from "./chat-list-item";
import { ChatSearch } from "./chat-search";
import { PeopleResults } from "./people-results";

type ChatListProps = {
  chats: ChatSummary[];
  people: PersonView[];
  filter: ChatFilter;
  query: string;
  unreadCount: number;
  activeId: string | null;
  meId: string;
};

const refreshEvents = new Set(["message.created", "message.deleted", "conversation.updated", "member.changed"]);

export function ChatList({ chats: initialChats, people, filter, query: initialQuery, unreadCount: initialUnread, activeId, meId }: ChatListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState(initialQuery);
  const [searching, startSearch] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const refreshTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [source, setSource] = useState(initialChats);
  const [live, setLive] = useState({ chats: initialChats, unread: initialUnread });
  if (source !== initialChats) {
    setSource(initialChats);
    setLive({ chats: initialChats, unread: initialUnread });
  }
  const { chats: listed, unread: unreadCount } = live;
  const typing = useTypingMap();
  const [onlineOverrides, setOnlineOverrides] = useState<Record<string, boolean>>({});
  const chats = listed.map((chat) =>
    chat.peerId && chat.peerId in onlineOverrides ? { ...chat, online: onlineOverrides[chat.peerId] ?? chat.online } : chat,
  );

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearTimeout(refreshTimer.current);
    },
    [],
  );

  useRealtime((event) => {
    if (event.type === "typing") {
      typing.add(event.data.conversationId, event.data);
      return;
    }
    if (event.type === "presence") {
      setOnlineOverrides((current) => ({ ...current, [event.data.userId]: event.data.online }));
      return;
    }
    if (event.type === "message.created" && event.data.senderId) {
      typing.remove(event.data.conversationId, event.data.senderId);
    }
    const relevant =
      refreshEvents.has(event.type) ||
      (event.type === "receipt.updated" && event.data.userId === meId) ||
      (event.type === "message.updated" && chats.some((chat) => chat.id === event.data.conversationId));
    if (!relevant) return;
    clearTimeout(refreshTimer.current);
    refreshTimer.current = setTimeout(() => {
      startTransition(async () => {
        const result = await loadChatList({ filter, query: initialQuery });
        if (result.ok) {
          startTransition(() => {
            setLive(result.data);
            setOnlineOverrides({});
          });
        }
      });
    }, 250);
  });

  const search = chatListQuery(filter, initialQuery);
  const grouped = filter === "all" && !initialQuery.trim();
  const pinned = grouped ? chats.filter((chat) => chat.pinned) : [];
  const rest = grouped ? chats.filter((chat) => !chat.pinned) : chats;

  function handleQuery(value: string) {
    setQuery(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      startSearch(() => {
        router.replace(`${pathname}${chatListQuery(filter, value)}` as Route, { scroll: false });
      });
    }, 250);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-3 px-4 pt-4 pb-3 md:pt-5">
        <ChatListHeader filter={filter} pathname={pathname} query={initialQuery} />
        <ChatSearch value={query} onChange={handleQuery} />
        <ChatFilters pathname={pathname} active={filter} query={initialQuery} unreadCount={unreadCount} />
      </div>
      <div
        className={cn("min-h-0 flex-1 overflow-y-auto px-2 pb-4 transition-opacity duration-150", searching && "opacity-60")}
        aria-busy={searching}
      >
        {chats.length === 0 && people.length === 0 ? (
          <EmptyState
            icon={<SearchIcon size={22} />}
            title={initialQuery ? "No chats found" : filter === "archived" ? "Nothing archived" : "No chats yet"}
            description={
              initialQuery
                ? `Nothing matches “${initialQuery}”.`
                : filter === "all"
                  ? "Search for a name or username to start a chat."
                  : "No chats in this view yet."
            }
            className="py-12"
          />
        ) : null}
        {chats.length > 0 ? (
          <>
            {pinned.length > 0 ? (
              <section aria-labelledby="pinned-heading">
                <h2
                  id="pinned-heading"
                  className="flex items-center gap-1.5 px-3 pt-1 pb-1.5 text-2xs font-semibold tracking-wider text-muted uppercase"
                >
                  <PinIcon size={13} />
                  Pinned
                </h2>
                <ul className="flex flex-col gap-0.5">
                  {pinned.map((chat) => (
                    <ChatListItem
                      key={chat.id}
                      chat={chat}
                      active={chat.id === activeId}
                      search={search}
                      typingLabel={typingLabel(typing.map[chat.id] ?? [], chat.kind === "direct") || undefined}
                    />
                  ))}
                </ul>
              </section>
            ) : null}
            <section aria-labelledby="all-heading" className={pinned.length > 0 ? "mt-3" : undefined}>
              <h2
                id="all-heading"
                className={
                  grouped && pinned.length > 0
                    ? "px-3 pt-1 pb-1.5 text-2xs font-semibold tracking-wider text-muted uppercase"
                    : "sr-only"
                }
              >
                {grouped ? "All messages" : `${chats.length} results`}
              </h2>
              <ul className="flex flex-col gap-0.5">
                {rest.map((chat) => (
                  <ChatListItem
                      key={chat.id}
                      chat={chat}
                      active={chat.id === activeId}
                      search={search}
                      typingLabel={typingLabel(typing.map[chat.id] ?? [], chat.kind === "direct") || undefined}
                    />
                ))}
              </ul>
            </section>
          </>
        ) : null}
        {people.length > 0 ? <PeopleResults people={people} /> : null}
      </div>
    </div>
  );
}
