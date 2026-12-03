"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useChatWallpaper } from "@/lib/appearance";
import { cn } from "@/lib/utils/cn";
import { markRead } from "@/lib/actions/receipts";
import { noteRead, setOpenConversation } from "@/lib/read-marks";
import { useTimeZone } from "@/components/shell/time-zone";
import { Spinner } from "@/components/ui/spinner";
import { deliveryStatus } from "@/lib/utils/messages";
import { Confetti } from "./confetti";
import { ConversationComposer } from "./conversation-composer";
import { useConversation } from "./conversation-provider";
import { MessageActions } from "./message-actions";
import { MessageBubble } from "./message-bubble";
import { MessageList } from "./message-list";
import { SystemMessage } from "./system-message";
import { TypingIndicator } from "./typing-indicator";
import type { ThreadMessage } from "./thread-state";

const celebration =
  /happy\s*birthday|hbd|janmadin|jonmodin|জন্মদিন|congrat|অভিনন্দন|happy\s*new\s*year|shubho\s*noboborsho|শুভ নববর্ষ/i;

function firstUnread(
  messages: ThreadMessage[],
  lastReadAt: string | null,
  meId: string,
) {
  if (!lastReadAt) return { id: null, count: 0 };
  const unread = messages.filter(
    (message) =>
      message.createdAt > lastReadAt &&
      message.sender?.id !== meId &&
      message.kind !== "system",
  );
  return { id: unread[0]?.id ?? null, count: unread.length };
}

export function Conversation() {
  const {
    conversation,
    me,
    state,
    messages,
    loadOlder,
    loadingOlder,
    typists,
  } = useConversation();
  const { wallpaper } = useChatWallpaper(conversation.id);
  const latest = messages.at(-1);
  const latestKey = latest ? (latest.clientId ?? latest.id) : null;
  const [seenKey, setSeenKey] = useState(latestKey);
  const [burst, setBurst] = useState(0);
  if (latestKey !== seenKey) {
    setSeenKey(latestKey);
    if (seenKey !== null && latest && celebration.test(latest.body))
      setBurst((value) => value + 1);
  }
  const timeZone = useTimeZone();
  const scrollRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const unreadRef = useRef<HTMLLIElement>(null);
  const heightBeforeLoad = useRef<number | null>(null);
  const [unread] = useState(() =>
    firstUnread(messages, conversation.lastReadAt, me.id),
  );
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const firstId = messages[0]?.id;
  const last = messages.at(-1);
  const lastKey = last ? (last.clientId ?? last.id) : undefined;
  const group = conversation.kind !== "direct";

  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    if (unreadRef.current)
      unreadRef.current.scrollIntoView({ block: "center" });
    else container.scrollTop = container.scrollHeight;
  }, []);

  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (!container || heightBeforeLoad.current === null) return;
    container.scrollTop += container.scrollHeight - heightBeforeLoad.current;
    heightBeforeLoad.current = null;
  }, [firstId]);

  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (!container || !lastKey) return;
    const nearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight <
      240;
    if (nearBottom || last?.sender?.id === me.id)
      container.scrollTop = container.scrollHeight;
  }, [lastKey, last?.sender?.id, me.id, typists.length]);

  useEffect(() => {
    setOpenConversation(conversation.id);
    return () => setOpenConversation(null);
  }, [conversation.id]);

  useEffect(() => {
    const target = topRef.current;
    const container = scrollRef.current;
    if (!target || !container || !state.nextCursor) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !loadingOlder) {
          heightBeforeLoad.current = container.scrollHeight;
          loadOlder();
        }
      },
      { root: container, rootMargin: "200px 0px 0px 0px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [loadOlder, loadingOlder, state.nextCursor]);

  const lastReadable = [...messages]
    .reverse()
    .find((message) => !message.pending);
  const lastReadableId = lastReadable?.id;
  const lastReadableAt = lastReadable?.createdAt;
  const lastMarked = useRef<string | null>(null);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container || !lastReadableId) return;
    function attempt() {
      if (
        !container ||
        !lastReadableId ||
        lastMarked.current === lastReadableId
      )
        return;
      if (document.visibilityState !== "visible" || !document.hasFocus())
        return;
      const nearBottom =
        container.scrollHeight - container.scrollTop - container.clientHeight <
        160;
      if (!nearBottom) return;
      const messageId = lastReadableId;
      lastMarked.current = messageId;
      const readAt = lastReadableAt;
      if (readAt) noteRead(conversation.id, readAt, null);
      void markRead({ conversationId: conversation.id, messageId })
        .then((result) => {
          if (result.ok)
            noteRead(conversation.id, result.data.readAt, result.data.unread);
          else if (lastMarked.current === messageId) lastMarked.current = null;
        })
        .catch(() => {
          if (lastMarked.current === messageId) lastMarked.current = null;
        });
    }
    const timer = setTimeout(attempt, 120);
    container.addEventListener("scroll", attempt, { passive: true });
    window.addEventListener("focus", attempt);
    document.addEventListener("visibilitychange", attempt);
    return () => {
      clearTimeout(timer);
      container.removeEventListener("scroll", attempt);
      window.removeEventListener("focus", attempt);
      document.removeEventListener("visibilitychange", attempt);
    };
  }, [conversation.id, lastReadableId, lastReadableAt]);

  useEffect(() => {
    if (!highlighted) return;
    const timer = setTimeout(() => setHighlighted(null), 1600);
    return () => clearTimeout(timer);
  }, [highlighted]);

  function jumpTo(messageId: string) {
    const element = document.getElementById(`message-${messageId}`);
    if (!element) return;
    element.scrollIntoView({ block: "center", behavior: "smooth" });
    setHighlighted(messageId);
  }

  function renderMessage(message: ThreadMessage) {
    if (message.kind === "system")
      return <SystemMessage key={message.id} text={message.body} />;
    const outgoing = message.sender?.id === me.id;
    return (
      <MessageBubble
        message={message}
        outgoing={outgoing}
        showAuthor={group && !outgoing}
        timeZone={timeZone}
        highlighted={highlighted === message.id}
        status={
          outgoing
            ? (message.pending ?? deliveryStatus(message, state.receipts))
            : undefined
        }
        onReplyClick={jumpTo}
        actions={<MessageActions message={message} outgoing={outgoing} />}
      />
    );
  }

  return (
    <>
      {burst > 0 ? <Confetti key={burst} onDone={() => setBurst(0)} /> : null}
      <div
        ref={scrollRef}
        className={cn(
          "min-h-0 flex-1 overflow-y-auto overscroll-contain",
          wallpaper !== "plain" && `wallpaper-${wallpaper}`,
        )}
      >
        <div ref={topRef} aria-hidden="true" />
        {loadingOlder ? (
          <p className="flex justify-center pt-4 text-muted" role="status">
            <Spinner />
            <span className="sr-only">Loading older messages</span>
          </p>
        ) : null}
        {messages.length === 0 ? (
          <p className="px-6 py-16 text-center text-sm text-muted">
            No messages yet. Say hello.
          </p>
        ) : (
          <MessageList
            messages={messages}
            unreadFromId={unread.id}
            unreadCount={unread.count}
            unreadRef={unreadRef}
            renderMessage={renderMessage}
            className="chat-thread mx-auto flex w-full max-w-4xl flex-col gap-3 px-3 py-5 md:px-6"
          >
            {typists[0] ? (
              <TypingIndicator
                name={typists[0].name}
                initials={typists[0].initials}
                tone={typists[0].tone}
              />
            ) : null}
          </MessageList>
        )}
      </div>
      <div className="px-3 pt-2 pb-[max(12px,env(safe-area-inset-bottom))] md:px-6 md:pb-5">
        <ConversationComposer />
      </div>
    </>
  );
}
