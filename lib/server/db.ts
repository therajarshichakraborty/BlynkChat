import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/prisma/generated/client";
import { env } from "./env";

const globalForDb = globalThis as typeof globalThis & {
  relayDb?: { $disconnect: () => Promise<void> };
};

function createClient() {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
  });
}

function reuseCurrentClient() {
  const cached = globalForDb.relayDb;
  if (cached instanceof PrismaClient) return cached;
  if (cached) void cached.$disconnect();
  return createClient();
}

export const db = reuseCurrentClient();

if (env.NODE_ENV !== "production") {
  globalForDb.relayDb = db;
}
