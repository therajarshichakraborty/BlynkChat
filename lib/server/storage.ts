import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";
import { env } from "./env";

export type MediaFolder = "avatars" | "groups";

export const mediaRoute = "/api/media";

const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const types: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

const namePattern = /^[a-z0-9_-]+\.(jpg|png|webp)$/;
const folders: MediaFolder[] = ["avatars", "groups"];

function root() {
  return path.resolve(process.cwd(), env.STORAGE_DIR, "media");
}

function isBlobUrl(url: string) {
  return /^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(url);
}

function localPath(folder: string, name: string) {
  if (!folders.some((item) => item === folder) || !namePattern.test(name))
    return null;
  return path.join(root(), folder, name);
}

export async function saveImage(
  folder: MediaFolder,
  owner: string,
  file: File,
) {
  const extension = extensions[file.type] ?? "webp";
  const name =
    `${owner}-${randomBytes(6).toString("hex")}.${extension}`.toLowerCase();
  if (env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`${folder}/${name}`, file, {
      access: "public",
      addRandomSuffix: false,
      contentType: file.type,
      token: env.BLOB_READ_WRITE_TOKEN,
    });
    return blob.url;
  }
  const target = localPath(folder, name);
  if (!target) throw new Error("Invalid media path");
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, Buffer.from(await file.arrayBuffer()));
  return `${mediaRoute}/${folder}/${name}`;
}

export async function removeImage(url: string | null) {
  if (!url) return;
  try {
    if (isBlobUrl(url)) {
      if (env.BLOB_READ_WRITE_TOKEN)
        await del(url, { token: env.BLOB_READ_WRITE_TOKEN });
      return;
    }
    if (!url.startsWith(`${mediaRoute}/`)) return;
    const [folder = "", name = ""] = url
      .slice(mediaRoute.length + 1)
      .split("/");
    const target = localPath(folder, name);
    if (target) await rm(target, { force: true });
  } catch (error) {
    console.error("[blynkchat:storage]", error);
  }
}

export async function readImage(folder: string, name: string) {
  const target = localPath(folder, name);
  if (!target) return null;
  const info = await stat(target).catch(() => null);
  if (!info?.isFile()) return null;
  const extension = name.split(".").at(-1) ?? "";
  return {
    bytes: await readFile(target),
    type: types[extension] ?? "application/octet-stream",
    size: info.size,
  };
}
