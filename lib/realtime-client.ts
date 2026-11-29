import { useEffect, useEffectEvent } from "react";
import { io, type Socket } from "socket.io-client";
import type { RealtimeEvent } from "@/types/realtime";
import {
  socketPath,
  type ClientToServerEvents,
  type ServerToClientEvents,
} from "@/types/socket";

type Listener = (event: RealtimeEvent) => void;
type ClientSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

const listeners = new Set<Listener>();
let socket: ClientSocket | null = null;
let lastEventId = "";
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let attempts = 0;
let users = 0;

function isRealtimeEvent(value: unknown): value is RealtimeEvent {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    "data" in value
  );
}

function emit(event: RealtimeEvent) {
  for (const listener of listeners) listener(event);
}

function scheduleReconnect() {
  if (retryTimer || users === 0) return;
  const delay = Math.min(30_000, 1000 * 2 ** attempts) + Math.random() * 500;
  attempts += 1;
  retryTimer = setTimeout(() => {
    retryTimer = null;
    open();
  }, delay);
}

function open() {
  if (socket || users === 0) return;
  const next: ClientSocket = io({
    path: socketPath,
    transports: ["websocket", "polling"],
    withCredentials: true,
    auth: (send) => send(lastEventId ? { lastEventId } : {}),
  });
  socket = next;
  next.on("connect", () => {
    attempts = 0;
  });
  next.on("event", (event) => {
    if (!isRealtimeEvent(event)) return;
    if (event.id) lastEventId = event.id;
    emit(event);
  });
  next.on("connect_error", () => {
    if (next.active) return;
    next.close();
    if (socket === next) socket = null;
    scheduleReconnect();
  });
}

function retain() {
  users += 1;
  open();
}

function release() {
  users -= 1;
  if (users > 0) return;
  if (retryTimer) clearTimeout(retryTimer);
  retryTimer = null;
  socket?.close();
  socket = null;
}

export function sendTypingSignal(conversationId: string) {
  if (!socket?.connected) return;
  socket.volatile.emit("typing", { conversationId });
}

export function useRealtime(handler: Listener) {
  const onEvent = useEffectEvent(handler);
  useEffect(() => {
    const listener: Listener = (event) => onEvent(event);
    listeners.add(listener);
    retain();
    return () => {
      listeners.delete(listener);
      release();
    };
  }, []);
}
