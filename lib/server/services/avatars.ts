import "server-only";
import { del, put } from "@vercel/blob";
import { avatarMaxBytes, isAvatarType } from "@/lib/validation/avatar";
import { db } from "../db";
import { env } from "../env";
import { invalid, ServiceError } from "../errors";
import { assertWithinLimit } from "../rate-limit";

const extensions = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

function requireToken() {
  if (!env.BLOB_READ_WRITE_TOKEN) {
    throw new ServiceError(
      "FORBIDDEN",
      "Photo uploads are not configured yet.",
    );
  }
  return env.BLOB_READ_WRITE_TOKEN;
}

function isBlobUrl(url: string | null): url is string {
  return (
    url !== null &&
    /^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(url)
  );
}

async function removeBlob(url: string | null, token: string) {
  if (!isBlobUrl(url)) return;
  await del(url, { token }).catch((error: unknown) =>
    console.error("[blynkchat:avatar]", error),
  );
}

export async function replaceAvatar(userId: string, file: File) {
  const token = requireToken();
  assertWithinLimit("upload", userId);
  if (!isAvatarType(file.type)) throw invalid("Use a JPG, PNG or WebP image.");
  if (file.size > avatarMaxBytes) throw invalid("Choose an image under 4 MB.");

  const current = await db.user.findUnique({
    where: { id: userId },
    select: { image: true },
  });
  const blob = await put(`avatars/${userId}.${extensions[file.type]}`, file, {
    access: "public",
    addRandomSuffix: true,
    contentType: file.type,
    token,
  });
  await db.user.update({ where: { id: userId }, data: { image: blob.url } });
  await removeBlob(current?.image ?? null, token);
  return { image: blob.url };
}

export async function clearAvatar(userId: string) {
  const current = await db.user.findUnique({
    where: { id: userId },
    select: { image: true },
  });
  await db.user.update({ where: { id: userId }, data: { image: null } });
  if (env.BLOB_READ_WRITE_TOKEN)
    await removeBlob(current?.image ?? null, env.BLOB_READ_WRITE_TOKEN);
  return { image: null };
}
