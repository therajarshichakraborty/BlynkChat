import type { IncomingMessage, Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import {
  socketPath,
  type ClientToServerEvents,
  type RelayGateway,
  type ServerToClientEvents,
  type SocketData,
} from "@/types/socket";

type AttachOptions = {
  allowedOrigins?: string[];
  destroyUpgrade?: boolean;
};

const globalForGateway = globalThis as typeof globalThis & {
  relayGateway?: RelayGateway;
};

function normalizeOrigin(value: string) {
  try {
    return new URL(value.trim()).origin;
  } catch {
    return value.trim().replace(/\/+$/, "");
  }
}

function originAllowed(request: IncomingMessage, allowedOrigins: string[]) {
  const origin = request.headers.origin;
  if (!origin) return true;
  if (allowedOrigins.includes(origin)) return true;
  try {
    return new URL(origin).host === request.headers.host;
  } catch {
    return false;
  }
}

export function attachSocketServer(
  httpServer: HttpServer,
  {
    allowedOrigins: configuredOrigins = [],
    destroyUpgrade = true,
  }: AttachOptions = {},
) {
  const allowedOrigins = configuredOrigins
    .filter((origin) => origin.trim().length > 0)
    .map(normalizeOrigin);
  const io = new Server<
    ClientToServerEvents,
    ServerToClientEvents,
    Record<string, never>,
    SocketData
  >(httpServer, {
    path: socketPath,
    serveClient: false,
    destroyUpgrade,
    pingInterval: 25_000,
    pingTimeout: 20_000,
    cors: { origin: allowedOrigins, methods: ["GET", "POST"] },
    allowRequest: (request, callback) =>
      callback(null, originAllowed(request, allowedOrigins)),
  });

  io.use((socket, proceed) => {
    const gateway = globalForGateway.relayGateway;
    if (!gateway) {
      proceed(new Error("UNAVAILABLE"));
      return;
    }
    gateway
      .authenticate(socket)
      .then((failure) => proceed(failure ? new Error(failure) : undefined))
      .catch(() => proceed(new Error("UNAVAILABLE")));
  });

  io.on("connection", (socket) => {
    const gateway = globalForGateway.relayGateway;
    if (gateway) gateway.connect(socket);
    else socket.disconnect(true);
  });

  return io;
}
