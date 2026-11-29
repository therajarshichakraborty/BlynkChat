import { createServer, type IncomingMessage } from "node:http";
import next from "next";
import { Server } from "socket.io";
import {
  socketPath,
  type ClientToServerEvents,
  type RelayGateway,
  type ServerToClientEvents,
  type SocketData,
} from "./types/socket";

const dev = process.argv.includes("--dev");
const port = Number(process.env.PORT ?? 4040);

if (!process.env.NODE_ENV) {
  Object.assign(process.env, { NODE_ENV: dev ? "development" : "production" });
}

const globalForGateway = globalThis as typeof globalThis & {
  relayGateway?: RelayGateway;
};

function isSameOrigin(request: IncomingMessage) {
  const origin = request.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.host;
  } catch {
    return false;
  }
}

async function main() {
  const nextUpgrades = createServer();
  const app = next({
    dev,
    hostname: "localhost",
    port,
    httpServer: nextUpgrades,
  });
  const handle = app.getRequestHandler();

  const server = createServer((request, response) => {
    void handle(request, response);
  });

  const io = new Server<
    ClientToServerEvents,
    ServerToClientEvents,
    Record<string, never>,
    SocketData
  >(server, {
    path: socketPath,
    serveClient: false,
    destroyUpgrade: false,
    pingInterval: 25_000,
    pingTimeout: 20_000,
    allowRequest: (request, callback) => callback(null, isSameOrigin(request)),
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

  server.on("upgrade", (request, socket, head) => {
    if (request.url?.startsWith(socketPath)) return;
    nextUpgrades.emit("upgrade", request, socket, head);
  });

  await app.prepare();

  server.listen(port, () => {
    console.log(
      `> Ready on http://localhost:${port} (${dev ? "development" : "production"}, socket.io on ${socketPath})`,
    );
  });
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
