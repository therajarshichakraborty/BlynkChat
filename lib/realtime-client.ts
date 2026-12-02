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

type Credentials = { token: string; url: string | null };

let opening = false;

async function fetchCredentials(): Promise<Credentials | null> {
  const response = await fetch("/api/realtime/token", { cache: "no-store" });
  if (!response.ok) return null;
  const body: unknown = await response.json();
  if (
    typeof body !== "object" ||
    body === null ||
    !("data" in body) ||
    typeof body.data !== "object" ||
    body.data === null ||
    !("token" in body.data) ||
    typeof body.data.token !== "string"
  )
    return null;
  const url =
    "url" in body.data && typeof body.data.url === "string"
      ? body.data.url
      : null;
  return { token: body.data.token, url };
}

function authenticator(initialToken: string) {
  let pending: string | null = initialToken;
  return (send: (data: object) => void) => {
    const ready = pending;
    pending = null;
    const token = ready
      ? Promise.resolve(ready)
      : fetchCredentials()
          .then((credentials) => credentials?.token ?? null)
          .catch(() => null);
    void token.then((value) =>
      send({
        ...(value ? { token: value } : {}),
        ...(lastEventId ? { lastEventId } : {}),
      }),
    );
  };
}

function open() {
  if (socket || opening || users === 0) return;
  opening = true;
  void fetchCredentials()
    .catch(() => null)
    .then((credentials) => {
      opening = false;
      if (socket || users === 0) return;
      if (!credentials) {
        scheduleReconnect();
        return;
      }
      connect(credentials);
    });
}

function connect({ token, url }: Credentials) {
  const options = {
    path: socketPath,
    transports: ["websocket", "polling"],
    reconnectionDelay: 500,
    reconnectionDelayMax: 5000,
    auth: authenticator(token),
  };
  const next: ClientSocket = url ? io(url, options) : io(options);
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
  next.on("connect_error", (error) => {
    console.warn(`[relay:realtime] could not connect: ${error.message}`);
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
