import { createServer } from "node:http";

try {
  process.loadEnvFile();
} catch {}

async function main() {
  const { env } = await import("@/lib/server/env");
  const { installGateway } = await import("@/lib/server/realtime/gateway");
  const { attachSocketServer } = await import(
    "@/lib/socket/attach-socket-server"
  );
  const { socketPath } = await import("@/types/socket");

  const port = Number(process.env.PORT ?? 4050);
  const allowedOrigins = (env.SOCKET_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  installGateway();

  const server = createServer((request, response) => {
    if (request.url === "/health") {
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ ok: true }));
      return;
    }
    response.writeHead(404);
    response.end();
  });

  attachSocketServer(server, { allowedOrigins });

  server.listen(port, () => {
    console.log(
      `> Socket server on port ${port} at ${socketPath}, allowing ${allowedOrigins.join(", ") || "same origin only"}`,
    );
  });
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
