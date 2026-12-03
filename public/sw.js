self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

function readPush(event) {
  if (!event.data) return null;
  try {
    return event.data.json();
  } catch {
    return { title: "BlynkChat", body: event.data.text(), url: "/chats" };
  }
}

async function isReading(url) {
  const windows = await self.clients.matchAll({
    type: "window",
    includeUncontrolled: true,
  });
  return windows.some(
    (client) =>
      client.focused &&
      client.visibilityState === "visible" &&
      new URL(client.url).pathname === url,
  );
}

self.addEventListener("push", (event) => {
  const notice = readPush(event);
  if (!notice) return;
  event.waitUntil(
    (async () => {
      const url = notice.url || "/chats";
      if (await isReading(url)) return;
      await self.registration.showNotification(notice.title || "BlynkChat", {
        body: notice.body || "",
        tag: notice.tag || url,
        renotify: true,
        icon: notice.icon || "/apple-icon",
        badge: "/apple-icon",
        timestamp: Date.now(),
        data: { url },
      });
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/chats";
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      const existing = windows.find(
        (client) => new URL(client.url).origin === self.location.origin,
      );
      if (existing) {
        await existing.focus();
        if ("navigate" in existing) await existing.navigate(url);
        return;
      }
      await self.clients.openWindow(url);
    })(),
  );
});
