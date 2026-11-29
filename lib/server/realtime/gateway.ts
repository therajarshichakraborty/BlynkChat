import "server-only";
import { z } from "zod";
import { idSchema } from "@/lib/validation/common";
import type { RealtimeEvent } from "@/types/realtime";
import type { RelayGateway, RelaySocket } from "@/types/socket";
import {
  markDisconnected,
  markOnline,
  onlinePeersOf,
  signalTyping,
} from "../services/presence";
import { markAllDelivered, noteDelivered } from "../services/receipts";
import { hub } from "./hub";
import { verifySocketToken } from "./token";

const typingSchema = z.object({ conversationId: idSchema });
const handshakeSchema = z.object({
  token: z.string().min(1).max(512).optional(),
  lastEventId: z.string().min(1).max(64).optional(),
});

function handshakeOf(socket: RelaySocket) {
  const parsed = handshakeSchema.safeParse(socket.handshake.auth);
  return parsed.success ? parsed.data : {};
}

async function authenticate(socket: RelaySocket) {
  const { token } = handshakeOf(socket);
  const userId = token ? verifySocketToken(token) : null;
  if (!userId) return "UNAUTHORIZED";
  socket.data.userId = userId;
  try {
    await hub.ensureListening();
    return null;
  } catch (error) {
    console.error("[relay:socket] could not start listening", error);
    return "UNAVAILABLE";
  }
}

async function replayMissed(socket: RelaySocket, userId: string) {
  const { lastEventId } = handshakeOf(socket);
  if (!lastEventId) return;
  const missed = await hub.missedSince(userId, lastEventId);
  if (missed === null) {
    socket.emit("event", {
      id: "",
      type: "resync",
      data: { reason: "Missed events expired." },
    });
    return;
  }
  for (const event of missed) socket.emit("event", event);
}

async function sendPresenceSnapshot(socket: RelaySocket, userId: string) {
  const online = await onlinePeersOf(userId, hub.connectedUserIds());
  for (const peerId of online) {
    socket.emit("event", {
      id: "",
      type: "presence",
      data: { userId: peerId, online: true, lastSeenAt: null },
    });
  }
}

function deliver(socket: RelaySocket, userId: string, event: RealtimeEvent) {
  if (event.type === "typing" || event.type === "presence")
    socket.volatile.emit("event", event);
  else socket.emit("event", event);
  if (event.type === "message.created" && event.data.senderId !== userId)
    noteDelivered(userId, event.data.conversationId);
}

function logFailure(scope: string) {
  return (error: unknown) => console.error(`[relay:${scope}]`, error);
}

function connect(socket: RelaySocket) {
  const { userId } = socket.data;
  const unsubscribe = hub.subscribe({
    userId,
    send: (event) => deliver(socket, userId, event),
  });

  socket.on("typing", (payload) => {
    const parsed = typingSchema.safeParse(payload);
    if (!parsed.success) return;
    void signalTyping(userId, parsed.data.conversationId).catch(
      () => undefined,
    );
  });

  socket.on("disconnect", () => {
    unsubscribe();
    if (hub.connectionsFor(userId) === 0) markDisconnected(userId);
  });

  void markAllDelivered(userId).catch(logFailure("receipts"));
  void markOnline(userId, hub.connectionsFor(userId) === 1).catch(
    logFailure("presence"),
  );
  void replayMissed(socket, userId).catch(logFailure("socket"));
  void sendPresenceSnapshot(socket, userId).catch(logFailure("presence"));
}

const globalForGateway = globalThis as typeof globalThis & {
  relayGateway?: RelayGateway;
};

export function installGateway() {
  globalForGateway.relayGateway = { authenticate, connect };
}
