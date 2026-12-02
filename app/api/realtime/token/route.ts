import {
  createSocketToken,
  socketServerUrl,
} from "@/lib/server/realtime/token";
import { getSessionUser } from "@/lib/server/session";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return Response.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Log in again." } },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }
  return Response.json(
    {
      ok: true,
      data: { token: createSocketToken(user.id), url: socketServerUrl() },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
