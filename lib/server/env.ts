import "server-only";
import { z } from "zod";

const legacySslModes = new Set(["prefer", "require", "verify-ca"]);

function withVerifiedSsl(value: string) {
  const url = new URL(value);
  const mode = url.searchParams.get("sslmode");
  if (mode && legacySslModes.has(mode))
    url.searchParams.set("sslmode", "verify-full");
  return url.toString();
}

const databaseUrl = z
  .url({ protocol: /^postgres(ql)?$/ })
  .transform(withVerifiedSsl);

const envSchema = z.object({
  DATABASE_URL: databaseUrl,
  DATABASE_LISTEN_URL: databaseUrl.optional(),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url(),
  BLOB_READ_WRITE_TOKEN: z.string().min(1).optional(),
  STORAGE_DIR: z.string().min(1).default("storage"),
  SOCKET_ALLOWED_ORIGINS: z.string().optional(),
  SOCKET_URL: z.string().optional(),
  NEXT_PUBLIC_SOCKET_URL: z.string().optional(),
  VAPID_PUBLIC_KEY: z.string().min(80).optional(),
  VAPID_PRIVATE_KEY: z.string().min(40).optional(),
  VAPID_SUBJECT: z
    .string()
    .regex(/^(mailto:|https:\/\/)/)
    .optional(),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
});

export const env = envSchema.parse(process.env);
