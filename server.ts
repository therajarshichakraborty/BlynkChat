import { createServer } from "node:http";
import next from "next";
import { attachSocketServer } from "./lib/socket/attach-socket-server";
import { socketPath } from "./types/socket";

const dev = process.argv.includes("--dev");
const port = Number(process.env.PORT ?? 4040);

if (!process.env.NODE_ENV) {
  Object.assign(process.env, { NODE_ENV: dev ? "development" : "production" });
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

  attachSocketServer(server, { destroyUpgrade: false });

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
