import { useSyncExternalStore } from "react";

type ReadMarks = {
  readAt: ReadonlyMap<string, string>;
  unreadTotal: number | null;
};

const listeners = new Set<() => void>();
let marks: ReadMarks = { readAt: new Map(), unreadTotal: null };

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function snapshot() {
  return marks;
}

export function noteRead(
  conversationId: string,
  at: string,
  unreadTotal: number | null,
) {
  const current = marks.readAt.get(conversationId);
  const readAt = new Map(marks.readAt);
  if (!current || current < at) readAt.set(conversationId, at);
  marks = {
    readAt,
    unreadTotal: unreadTotal ?? marks.unreadTotal,
  };
  for (const listener of listeners) listener();
}

export function useReadMarks() {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

export function readSince(
  readAt: ReadonlyMap<string, string>,
  conversationId: string,
  lastActivityAt: string,
) {
  const at = readAt.get(conversationId);
  return at !== undefined && at >= lastActivityAt;
}

let openConversationId: string | null = null;

export function setOpenConversation(conversationId: string | null) {
  openConversationId = conversationId;
}

export function isReadingConversation(conversationId: string) {
  return (
    openConversationId === conversationId &&
    typeof document !== "undefined" &&
    document.visibilityState === "visible" &&
    document.hasFocus()
  );
}
