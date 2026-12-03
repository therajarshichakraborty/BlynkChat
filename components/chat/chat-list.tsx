"use client";

import { useParams, usePathname, useSearchParams } from "next/navigation";
import {
  startTransition,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useTransition,
} from "react";
import { SearchIcon } from "@/components/icons/search-icon";
import { EmptyState } from "@/components/ui/empty-state";
import { loadChatList } from "@/lib/actions/chats";
import { useTypingMap } from "@/lib/hooks/use-typing-map";
import { readSince, useReadMarks } from "@/lib/read-marks";
import { knownPresence, useRealtime } from "@/lib/realtime-client";
import { typingLabel } from "@/lib/utils/typing";
import { chatListQuery, parseChatFilter } from "@/lib/utils/chat-filters";
import { cn } from "@/lib/utils/cn";
import { applyIncomingMessage } from "@/lib/utils/live-chat-list";
import type { ChatFilter, ChatSummary, PersonView } from "@/types/conversation";
import { ChatFilters } from "./chat-filters";
import { ChatListHeader } from "./chat-list-header";
import { ChatListItem } from "./chat-list-item";
import { ChatSearch } from "./chat-search";
import { PeopleResults } from "./people-results";
import { PushPrompt } from "./push-prompt";
import { StoryTray } from "@/components/story/story-tray";
import type { SenderView } from "@/types/message";
import type { StoryTray as StoryTrayData } from "@/types/story";
import { useUnreadTotal } from "@/components/shell/unread-provider";

type ChatListData = {
  chats: ChatSummary[];
  unread: number;
  people: PersonView[];
};

type ChatListProps = {
  initial: ChatListData & { loadedAt: number };
  meId: string;
  stories: StoryTrayData;
  me: SenderView;
};

type Loaded = ChatListData & { key: string };

const refreshEvents = new Set([
  "message.created",
  "message.deleted",
  "member.changed",
  "conversation.updated",
  "resync",
]);

const defaultKey = listKey("all", "");
const staleAfterMs = 5000;

function listKey(filter: ChatFilter, query: string) {
  return `${filter}:${query.trim()}`;
}

export function ChatList({ initial, meId, stories, me }: ChatListProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams<{ id?: string }>();
  const activeId = typeof params.id === "string" ? params.id : null;
  const filter = parseChatFilter(searchParams.get("filter"));
  const query = (searchParams.get("q") ?? "").trim();
  const key = listKey(filter, query);

  const [draft, setDraft] = useState(query);
  const [searching, startSearch] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const refreshTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const requested = useRef(0);

  const [source, setSource] = useState(initial);
  const [loaded, setLoaded] = useState<Loaded>({ ...initial, key: defaultKey });
  if (source !== initial) {
    setSource(initial);
    if (key === defaultKey) setLoaded({ ...initial, key: defaultKey });
  }

  const { readAt } = useReadMarks();
  const typing = useTypingMap();
  const [, setPresenceVersion] = useState(0);
  const current = loaded.key === key;
  const chats = loaded.chats
    .map((chat) => {
      const live = chat.peerId ? knownPresence(chat.peerId) : undefined;
      const read =
        chat.id === activeId || readSince(readAt, chat.id, chat.lastActivityAt);
      if (!live && !read) return chat;
      return {
        ...chat,
        online: live ? live.online : chat.online,
        unread: read ? 0 : chat.unread,
      };
    })
    .filter(
      (chat) => filter !== "unread" || chat.unread > 0 || chat.id === activeId,
    );
  const unreadTotal = useUnreadTotal();
  const people = loaded.people;

  function reload(nextFilter: ChatFilter, nextQuery: string) {
    const ticket = ++requested.current;
    const nextKey = listKey(nextFilter, nextQuery);
    startSearch(async () => {
      const result = await loadChatList({
        filter: nextFilter,
        query: nextQuery,
      });
      if (ticket !== requested.current || !result.ok) return;
      startTransition(() => setLoaded({ ...result.data, key: nextKey }));
    });
  }

  const reloadCurrent = useEffectEvent(() => reload(filter, query));
  const freshness = useEffectEvent(() => Date.now() - initial.loadedAt);

  useEffect(() => {
    if (loaded.key !== key) reloadCurrent();
  }, [key, loaded.key]);

  useEffect(() => {
    if (freshness() > staleAfterMs) reloadCurrent();
  }, []);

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
      setPresenceVersion((version) => version + 1);
      return;
    }
    if (event.type === "message.created" && event.data.senderId) {
      typing.remove(event.data.conversationId, event.data.senderId);
    }
    if (event.type === "message.created" && event.data.message) {
      const incoming = event.data.message;
      setLoaded((state) => {
        const next = applyIncomingMessage(
          state.chats,
          incoming,
          meId,
          activeId,
        );
        return next ? { ...state, chats: next } : state;
      });
    }
    const relevant =
      refreshEvents.has(event.type) ||
      (event.type === "receipt.updated" && event.data.userId === meId) ||
      (event.type === "message.updated" &&
        chats.some((chat) => chat.id === event.data.conversationId));
    if (!relevant) return;
    clearTimeout(refreshTimer.current);
    refreshTimer.current = setTimeout(() => reload(filter, query), 250);
  });

  function navigate(nextFilter: ChatFilter, nextQuery: string) {
    const url = `${pathname}${chatListQuery(nextFilter, nextQuery)}`;
    window.history.replaceState(window.history.state, "", url);
  }

  function handleQuery(value: string) {
    setDraft(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => navigate(filter, value), 200);
  }

  const search = chatListQuery(filter, query);
  const empty = current && chats.length === 0 && people.length === 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-3 px-4 pt-4 pb-3 md:pt-5">
        <ChatListHeader
          filter={filter}
          onFilter={(next) => navigate(next, query)}
        />
        <ChatSearch value={draft} onChange={handleQuery} />
        <ChatFilters
          active={filter}
          unreadCount={unreadTotal}
          onSelect={(next) => navigate(next, query)}
        />
      </div>
      <div
        className={cn(
          "min-h-0 flex-1 overflow-y-auto px-2 pb-4 transition-opacity duration-150",
          (searching || !current) && "opacity-60",
        )}
        aria-busy={searching || !current}
      >
        {query ? null : <StoryTray initial={stories} me={me} />}
        {query ? null : <PushPrompt />}
        {empty ? (
          <EmptyState
            icon={<SearchIcon size={22} />}
            title={query ? "No chats found" : "No chats yet"}
            description={
              query
                ? `Nothing matches “${query}”.`
                : filter === "all"
                  ? "Search for a name or username to start a chat."
                  : "No chats in this view yet."
            }
            className="py-12"
          />
        ) : null}
        {chats.length > 0 ? (
          <section aria-labelledby="chats-heading">
            <h2 id="chats-heading" className="sr-only">
              {query ? `${chats.length} results` : "Chats"}
            </h2>
            <ul className="flex flex-col gap-0.5">
              {chats.map((chat) => (
                <ChatListItem
                  key={chat.id}
                  chat={chat}
                  active={chat.id === activeId}
                  search={search}
                  typingLabel={
                    typingLabel(
                      typing.map[chat.id] ?? [],
                      chat.kind === "direct",
                    ) || undefined
                  }
                />
              ))}
            </ul>
          </section>
        ) : null}
        {current && people.length > 0 ? (
          <PeopleResults people={people} />
        ) : null}
      </div>
    </div>
  );
}
