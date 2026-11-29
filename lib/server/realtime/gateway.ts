import "server-only";
import { z } from "zod";
import { idSchema } from "@/lib/validation/common";
import type { RealtimeEvent } from "@/types/realtime";
import type { RelayGateway, RelaySocket } from "@/types/socket";
import { auth } from "../auth";
import {
  markDisconnected,
  markOnline,
  signalTyping,
} from "../services/presence";
import { markAllDelivered, noteDelivered } from "../services/receipts";
import { hub } from "./hub";

const typingSchema = z.object({ conversationId: idSchema });
const handshakeSchema = z.object({
  lastEventId: z.string().min(1).max(64).optional(),
});

function headersOf(socket: RelaySocket) {
  const headers = new Headers();
  for (const [key, value] of Object.entries(socket.handshake.headers)) {
    if (typeof value === "string") headers.set(key, value);
    else if (Array.isArray(value))
      for (const item of value) headers.append(key, item);
  }
  return headers;
}

async function authenticate(socket: RelaySocket) {
  try {
    const session = await auth.api.getSession({ headers: headersOf(socket) });
    if (!session) return "UNAUTHORIZED";
    socket.data.userId = session.user.id;
    await hub.ensureListening();
    return null;
  } catch (error) {
    console.error("[relay:socket] could not authenticate", error);
    return "UNAVAILABLE";
  }
}

async function replayMissed(socket: RelaySocket, userId: string) {
  const handshake = handshakeSchema.safeParse(socket.handshake.auth);
  const lastEventId = handshake.success ? handshake.data.lastEventId : null;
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

function deliver(socket: RelaySocket, userId: string, event: RealtimeEvent) {
  if (event.type === "typing" || event.type === "presence")
    socket.volatile.emit("event", event);
  else socket.emit("event", event);
  if (event.type === "message.created" && event.data.senderId !== userId)
    noteDelivered(userId, event.data.conversationId);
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

  void markAllDelivered(userId).catch((error: unknown) =>
    console.error("[relay:receipts]", error),
  );
  void markOnline(userId, hub.connectionsFor(userId) === 1).catch(
    (error: unknown) => console.error("[relay:presence]", error),
  );
  void replayMissed(socket, userId).catch((error: unknown) =>
    console.error("[relay:socket] could not replay events", error),
  );
}

const globalForGateway = globalThis as typeof globalThis & {
  relayGateway?: RelayGateway;
};

export function installGateway() {
  globalForGateway.relayGateway = { authenticate, connect };
}
