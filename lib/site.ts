import type { Route } from "next";

export const siteName = "BlynkChat";
export const afterAuthRoute: Route = "/chats";

export const siteDescription =
  "Real-time direct messages and group chats in one fast app, synced across mobile, iPad and desktop.";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:4040";
