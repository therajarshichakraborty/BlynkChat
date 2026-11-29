import { revalidatePath } from "next/cache";
import { ServiceError } from "@/lib/server/errors";
import {
  clearGroupPhoto,
  replaceGroupPhoto,
} from "@/lib/server/services/group-details";
import { getSessionUser } from "@/lib/server/session";
import { idSchema } from "@/lib/validation/common";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type PhotoContext = { params: Promise<{ id: string }> };

const statusFor: Record<string, number> = {
  VALIDATION: 400,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  RATE_LIMITED: 429,
};

function failure(code: string, message: string, status: number) {
  return Response.json({ ok: false, error: { code, message } }, { status });
}

async function respond(
  context: PhotoContext,
  run: (
    userId: string,
    conversationId: string,
  ) => Promise<{ image: string | null }>,
) {
  const user = await getSessionUser();
  if (!user) return failure("UNAUTHORIZED", "Log in again.", 401);
  const parsed = idSchema.safeParse((await context.params).id);
  if (!parsed.success) return failure("NOT_FOUND", "Group not found.", 404);
  try {
    const data = await run(user.id, parsed.data);
    revalidatePath("/chats", "layout");
    return Response.json({ ok: true, data });
  } catch (error) {
    if (error instanceof ServiceError)
      return failure(error.code, error.message, statusFor[error.code] ?? 400);
    console.error("[blynkchat:group-photo]", error);
    return failure("INTERNAL", "Could not update the group photo.", 500);
  }
}

export async function POST(request: Request, context: PhotoContext) {
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File))
    return failure("VALIDATION", "Choose an image to upload.", 400);
  return respond(context, (userId, id) => replaceGroupPhoto(userId, id, file));
}

export async function DELETE(_request: Request, context: PhotoContext) {
  return respond(context, (userId, id) => clearGroupPhoto(userId, id));
}
