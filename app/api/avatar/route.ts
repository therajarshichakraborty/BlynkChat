import { revalidatePath } from "next/cache";
import { ServiceError } from "@/lib/server/errors";
import { clearAvatar, replaceAvatar } from "@/lib/server/services/avatars";
import { getSessionUser } from "@/lib/server/session";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function failure(code: string, message: string, status: number) {
  return Response.json({ ok: false, error: { code, message } }, { status });
}

const statusFor: Record<string, number> = {
  VALIDATION: 400,
  FORBIDDEN: 403,
  RATE_LIMITED: 429,
};

async function respond(run: () => Promise<{ image: string | null }>) {
  try {
    const data = await run();
    revalidatePath("/", "layout");
    return Response.json({ ok: true, data });
  } catch (error) {
    if (error instanceof ServiceError)
      return failure(error.code, error.message, statusFor[error.code] ?? 400);
    console.error("[blynkchat:avatar]", error);
    return failure("INTERNAL", "Could not update your photo. Try again.", 500);
  }
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return failure("UNAUTHORIZED", "Log in again.", 401);
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File))
    return failure("VALIDATION", "Choose an image to upload.", 400);
  return respond(() => replaceAvatar(user.id, file));
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return failure("UNAUTHORIZED", "Log in again.", 401);
  return respond(() => clearAvatar(user.id));
}
