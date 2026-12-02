import { useEffect, useEffectEvent } from "react";
import { io, type Socket } from "socket.io-client";
import type { RealtimeEvent } from "@/types/realtime";
import {
  socketPath,
  type ClientToServerEvents,
  type ServerToClientEvents,
} from "@/types/socket";

type Listener = (event: RealtimeEvent) => void;
type KnownPresence = { online: boolean; lastSeenAt: string | null };
type ClientSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

const listeners = new Set<Listener>();
let socket: ClientSocket | null = null;
let lastEventId = "";
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let attempts = 0;
let users = 0;
let connectedBefore = false;
const presenceByUser = new Map<string, KnownPresence>();

export function knownPresence(userId: string) {
  return presenceByUser.get(userId);
}

function isRealtimeEvent(value: unknown): value is RealtimeEvent {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    "data" in value
  );
}

function emit(event: RealtimeEvent) {
  if (event.type === "presence")
    presenceByUser.set(event.data.userId, {
      online: event.data.online,
      lastSeenAt: event.data.lastSeenAt,
    });
  for (const listener of listeners) listener(event);
}

function resyncLocally(reason: string) {
  emit({ id: "", type: "resync", data: { reason } });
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

const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL;

async function fetchToken() {
  const response = await fetch("/api/realtime/token", { cache: "no-store" });
  if (!response.ok) return null;
  const body: unknown = await response.json();
  if (
    typeof body === "object" &&
    body !== null &&
    "data" in body &&
    typeof body.data === "object" &&
    body.data !== null &&
    "token" in body.data &&
    typeof body.data.token === "string"
  )
    return body.data.token;
  return null;
}

function authenticate(send: (data: object) => void) {
  void fetchToken()
    .catch(() => null)
    .then((token) =>
      send({
        ...(token ? { token } : {}),
        ...(lastEventId ? { lastEventId } : {}),
      }),
    );
}

function open() {
  if (socket || users === 0) return;
  const options = {
    path: socketPath,
    transports: ["websocket", "polling"],
    reconnectionDelay: 500,
    reconnectionDelayMax: 5000,
    auth: authenticate,
  };
  const next: ClientSocket = socketUrl ? io(socketUrl, options) : io(options);
  socket = next;
  next.on("connect", () => {
    attempts = 0;
    if (connectedBefore && !lastEventId)
      resyncLocally("Reconnected without a replay point.");
    connectedBefore = true;
  });
  next.on("disconnect", (reason) => {
    markEveryoneOffline();
    if (reason === "io server disconnect") next.connect();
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

function markEveryoneOffline() {
  const online = [...presenceByUser].filter(([, presence]) => presence.online);
  for (const [userId, presence] of online)
    emit({
      id: "",
      type: "presence",
      data: { userId, online: false, lastSeenAt: presence.lastSeenAt },
    });
}

function reconnectNow() {
  if (users === 0 || document.visibilityState !== "visible") return;
  if (socket?.connected) return;
  if (retryTimer) clearTimeout(retryTimer);
  retryTimer = null;
  attempts = 0;
  if (socket) socket.connect();
  else open();
}

function watchNetwork() {
  window.addEventListener("online", reconnectNow);
  document.addEventListener("visibilitychange", reconnectNow);
}

function unwatchNetwork() {
  window.removeEventListener("online", reconnectNow);
  document.removeEventListener("visibilitychange", reconnectNow);
}

function retain() {
  users += 1;
  if (users === 1) watchNetwork();
  open();
}

function release() {
  users -= 1;
  if (users > 0) return;
  unwatchNetwork();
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
