import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "../env";

const tokenTtlMs = 60_000;

function signature(payload: string) {
  return createHmac("sha256", env.BETTER_AUTH_SECRET)
    .update(`socket:${payload}`)
    .digest("base64url");
}

export function createSocketToken(userId: string, now = Date.now()) {
  const payload = Buffer.from(`${userId}.${now + tokenTtlMs}`).toString(
    "base64url",
  );
  return `${payload}.${signature(payload)}`;
}

function originOf(value: string | undefined) {
  if (!value?.trim()) return null;
  try {
    return new URL(value.trim()).origin;
  } catch {
    return null;
  }
}

export function socketServerUrl() {
  return originOf(env.SOCKET_URL) ?? originOf(env.NEXT_PUBLIC_SOCKET_URL);
}

export function verifySocketToken(token: string, now = Date.now()) {
  const [payload, provided] = token.split(".");
  if (!payload || !provided) return null;
  const expected = Buffer.from(signature(payload));
  const actual = Buffer.from(provided);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual))
    return null;
  const [userId, expiresAt] = Buffer.from(payload, "base64url")
    .toString("utf8")
    .split(".");
  if (!userId || !expiresAt || Number(expiresAt) < now) return null;
  return userId;
}
