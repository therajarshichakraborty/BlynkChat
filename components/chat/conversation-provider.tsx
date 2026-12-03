"use client";

import {
  createContext,
  startTransition,
  use,
  useCallback,
  useEffect,
  useEffectEvent,
  useOptimistic,
  useReducer,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { useToast } from "@/components/ui/toast";
import {
  deleteMessage,
  editMessage,
  fetchMessage,
  loadLatestMessages,
  loadOlderMessages,
  sendMessage,
} from "@/lib/actions/messages";
import { useTypists } from "@/lib/hooks/use-typists";
import {
  knownPresence,
  sendTypingSignal,
  useRealtime,
} from "@/lib/realtime-client";
import {
  typingLabel as labelFor,
  typingThrottleMs,
  type Typist,
} from "@/lib/utils/typing";
import type { ConversationView, PresenceView } from "@/types/conversation";
import type { MessagePage, MessageView, SenderView } from "@/types/message";
import { rememberThread, restoreThread } from "./thread-cache";
import {
  threadReducer,
  type ThreadAction,
  type ThreadMessage,
  type ThreadState,
} from "./thread-state";
import { playSendSound } from "@/lib/sounds";

type ConversationContextValue = {
  conversation: ConversationView;
  me: SenderView;
  state: ThreadState;
  messages: ThreadMessage[];
  dispatch: (action: ThreadAction) => void;
  loadingOlder: boolean;
  loadOlder: () => void;
  notify: (message: string, tone?: "error" | "success") => void;
  presence: PresenceView | null;
  setPresence: (presence: PresenceView | null) => void;
  typingLabel: string;
  typists: Typist[];
  signalTyping: () => void;
  replyingTo: MessageView | null;
  setReplyingTo: (message: MessageView | null) => void;
  editing: MessageView | null;
  setEditing: (message: MessageView | null) => void;
  send: (body: string) => void;
  retry: (message: ThreadMessage) => void;
  saveEdit: (messageId: string, body: string) => void;
  remove: (messageId: string, scope: "me" | "everyone") => void;
};

const ConversationContext = createContext<ConversationContextValue | null>(
  null,
);

const freshForMs = 3000;

type ConversationProviderProps = {
  conversation: ConversationView;
  me: SenderView;
  initialPage: MessagePage & { loadedAt: number };
  children: ReactNode;
};

function livePresence(conversation: ConversationView) {
  const initial = conversation.presence;
  const peerId = conversation.peer?.id;
  if (!initial || !peerId || conversation.blocked !== "none") return initial;
  const live = knownPresence(peerId);
  if (!live) return initial;
  return {
    online: live.online,
    lastSeenAt: live.lastSeenAt ?? initial.lastSeenAt,
  };
}

function newClientId() {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export function ConversationProvider({
  conversation,
  me,
  initialPage,
  children,
}: ConversationProviderProps) {
  const { show } = useToast();
  const [state, dispatch] = useReducer(threadReducer, null, () =>
    restoreThread(conversation.id, initialPage, conversation.receipts),
  );
  const [messages, addOptimistic] = useOptimistic(
    state.messages,
    (list: ThreadMessage[], draft: ThreadMessage) => [
      ...list.filter((message) => message.clientId !== draft.clientId),
      draft,
    ],
  );
  const [loadingOlder, startLoading] = useTransition();
  const [presence, setPresence] = useState(() => livePresence(conversation));
  const [presenceBlockState, setPresenceBlockState] = useState(
    conversation.blocked,
  );
  if (presenceBlockState !== conversation.blocked) {
    setPresenceBlockState(conversation.blocked);
    setPresence(livePresence(conversation));
  }
  const [replyingTo, setReplyingTo] = useState<MessageView | null>(null);
  const [editing, setEditing] = useState<MessageView | null>(null);
  const { typists, add: addTypist, remove: removeTypist } = useTypists();
  const typingLabel = labelFor(typists, conversation.kind === "direct");
  const lastTypingSignal = useRef(0);

  function signalTyping() {
    const now = Date.now();
    if (now - lastTypingSignal.current < typingThrottleMs) return;
    lastTypingSignal.current = now;
    sendTypingSignal(conversation.id);
  }

  const cursor = state.nextCursor;
  const loadOlder = useCallback(() => {
    if (!cursor) return;
    startLoading(async () => {
      const result = await loadOlderMessages({
        conversationId: conversation.id,
        cursor,
      });
      if (result.ok) dispatch({ type: "older", page: result.data });
      else show(result.error.message);
    });
  }, [conversation.id, cursor, show]);

  function refreshMessage(messageId: string) {
    startTransition(async () => {
      const result = await fetchMessage({ messageId });
      startTransition(() => {
        if (result.ok) {
          dispatch({ type: "upsert", message: result.data });
        } else if (result.error.code === "NOT_FOUND")
          dispatch({ type: "hide", messageId });
      });
    });
  }

  function refreshLatest() {
    startTransition(async () => {
      const result = await loadLatestMessages({
        conversationId: conversation.id,
      });
      if (result.ok)
        startTransition(() => dispatch({ type: "latest", page: result.data }));
    });
  }

  useEffect(() => {
    rememberThread(conversation.id, state);
  }, [conversation.id, state]);

  const syncIfStale = useEffectEvent(() => {
    if (Date.now() - initialPage.loadedAt > freshForMs) refreshLatest();
  });

  useEffect(() => {
    syncIfStale();
  }, []);

  useRealtime((event) => {
    if (event.type === "resync") {
      refreshLatest();
      return;
    }
    if (event.type === "presence") {
      if (
        event.data.userId === conversation.peer?.id &&
        conversation.blocked === "none"
      ) {
        setPresence({
          online: event.data.online,
          lastSeenAt: event.data.lastSeenAt ?? presence?.lastSeenAt ?? null,
        });
      }
      return;
    }
    if (
      !("conversationId" in event.data) ||
      event.data.conversationId !== conversation.id
    )
      return;
    switch (event.type) {
      case "receipt.updated":
        if (event.data.userId !== me.id) {
          dispatch({
            type: "receipt",
            receipt: {
              userId: event.data.userId,
              lastReadAt: conversation.receiptsEnabled
                ? event.data.lastReadAt
                : null,
              lastDeliveredAt: event.data.lastDeliveredAt,
            },
          });
        }
        break;
      case "typing":
        if (event.data.userId !== me.id) addTypist(event.data);
        break;
      case "message.created":
        if (event.data.senderId) removeTypist(event.data.senderId);
        if (event.data.message)
          dispatch({ type: "upsert", message: event.data.message });
        else refreshMessage(event.data.messageId);
        break;
      case "message.updated":
      case "message.deleted":
        if (event.data.message)
          dispatch({ type: "patch", message: event.data.message });
        else refreshMessage(event.data.messageId);
        break;
    }
  });

  function deliver(draft: ThreadMessage, replyToId: string | undefined) {
    startTransition(async () => {
      addOptimistic(draft);
      const result = await sendMessage({
        conversationId: conversation.id,
        clientId: draft.clientId ?? newClientId(),
        body: draft.body,
        replyToId,
      });
      startTransition(() => {
        if (result.ok) {
          dispatch({ type: "upsert", message: result.data });
          playSendSound();
        } else {
          dispatch({
            type: "failed",
            message: { ...draft, pending: "failed" },
          });
          show(result.error.message);
        }
      });
    });
  }

  function send(body: string) {
    const clientId = newClientId();
    const reply = replyingTo;
    const draft: ThreadMessage = {
      id: `pending-${clientId}`,
      conversationId: conversation.id,
      clientId,
      sender: me,
      kind: "text",
      body: body.trim(),
      createdAt: new Date().toISOString(),
      editedAt: null,
      deleted: false,
      replyTo: reply
        ? {
            id: reply.id,
            author:
              reply.sender?.id === me.id ? "You" : (reply.sender?.name ?? ""),
            text: reply.body,
          }
        : null,
      story: null,
      pending: "sending",
    };
    setReplyingTo(null);
    deliver(draft, reply?.id);
  }

  function retry(message: ThreadMessage) {
    dispatch({ type: "discard", clientId: message.clientId ?? "" });
    deliver(
      { ...message, pending: "sending", createdAt: new Date().toISOString() },
      message.replyTo?.id,
    );
  }

  function saveEdit(messageId: string, body: string) {
    setEditing(null);
    startTransition(async () => {
      const result = await editMessage({ messageId, body });
      if (result.ok) dispatch({ type: "upsert", message: result.data });
      else show(result.error.message);
    });
  }

  function remove(messageId: string, scope: "me" | "everyone") {
    startTransition(async () => {
      const result = await deleteMessage({ messageId, scope });
      if (!result.ok) show(result.error.message);
      else if (result.data) dispatch({ type: "upsert", message: result.data });
      else dispatch({ type: "hide", messageId });
    });
  }

  return (
    <ConversationContext
      value={{
        conversation,
        me,
        state,
        messages,
        dispatch,
        loadingOlder,
        loadOlder,
        notify: show,
        presence,
        setPresence,
        typingLabel,
        typists,
        signalTyping,
        replyingTo,
        setReplyingTo,
        editing,
        setEditing,
        send,
        retry,
        saveEdit,
        remove,
      }}
    >
      {children}
    </ConversationContext>
  );
}

export function useConversation() {
  const value = use(ConversationContext);
  if (!value)
    throw new Error(
      "useConversation must be used inside ConversationProvider.",
    );
  return value;
}
