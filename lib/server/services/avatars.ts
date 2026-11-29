import "server-only";
import { avatarMaxBytes, isAvatarType } from "@/lib/validation/avatar";
import { db } from "../db";
import { invalid } from "../errors";
import { assertWithinLimit } from "../rate-limit";
import { removeImage, saveImage } from "../storage";

export function assertAvatarFile(file: File) {
  if (!isAvatarType(file.type)) throw invalid("Use a JPG, PNG or WebP image.");
  if (file.size > avatarMaxBytes) throw invalid("Choose an image under 4 MB.");
}

export async function replaceAvatar(userId: string, file: File) {
  assertWithinLimit("upload", userId);
  assertAvatarFile(file);
  const current = await db.user.findUnique({
    where: { id: userId },
    select: { image: true },
  });
  const image = await saveImage("avatars", userId, file);
  await db.user.update({ where: { id: userId }, data: { image } });
  await removeImage(current?.image ?? null);
  return { image };
}

export async function clearAvatar(userId: string) {
  const current = await db.user.findUnique({
    where: { id: userId },
    select: { image: true },
  });
  await db.user.update({ where: { id: userId }, data: { image: null } });
  await removeImage(current?.image ?? null);
  return { image: null };
}
