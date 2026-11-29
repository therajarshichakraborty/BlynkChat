export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { installGateway } = await import("./lib/server/realtime/gateway");
  installGateway();
}
