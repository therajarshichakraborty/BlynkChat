import { getSessionUser } from "@/lib/server/session";
import { readImage } from "@/lib/server/storage";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type MediaContext = { params: Promise<{ folder: string; name: string }> };

export async function GET(_request: Request, { params }: MediaContext) {
  const user = await getSessionUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const { folder, name } = await params;
  const image = await readImage(folder, name);
  if (!image) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(image.bytes), {
    headers: {
      "Content-Type": image.type,
      "Content-Length": String(image.size),
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
