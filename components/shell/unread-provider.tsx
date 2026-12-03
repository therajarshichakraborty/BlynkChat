"use client";

import {
  createContext,
  startTransition,
  use,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { loadUnreadTotal } from "@/lib/actions/receipts";
import { isReadingConversation, useReadMarks } from "@/lib/read-marks";
import { useRealtime } from "@/lib/realtime-client";

const UnreadContext = createContext(0);

type UnreadProviderProps = {
  initial: number;
  meId: string;
  children: ReactNode;
};

export function UnreadProvider({
  initial,
  meId,
  children,
}: UnreadProviderProps) {
  const [source, setSource] = useState(initial);
  const [count, setCount] = useState(initial);
  const { unreadTotal } = useReadMarks();
  const [markedTotal, setMarkedTotal] = useState(unreadTotal);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  if (source !== initial) {
    setSource(initial);
    setCount(initial);
  }
  if (markedTotal !== unreadTotal) {
    setMarkedTotal(unreadTotal);
    if (unreadTotal !== null) setCount(unreadTotal);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  useRealtime((event) => {
    const relevant =
      (event.type === "message.created" &&
        event.data.senderId !== meId &&
        !isReadingConversation(event.data.conversationId)) ||
      (event.type === "receipt.updated" && event.data.userId === meId) ||
      event.type === "message.deleted" ||
      event.type === "member.changed" ||
      event.type === "resync";
    if (!relevant) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      startTransition(async () => {
        const result = await loadUnreadTotal();
        if (result.ok) startTransition(() => setCount(result.data));
      });
    }, 300);
  });

  return <UnreadContext value={count}>{children}</UnreadContext>;
}

export function useUnreadTotal() {
  return use(UnreadContext);
}
