import { subscribeToPush, unsubscribeFromPush } from "@/lib/actions/push";

export type PushStatus = "unsupported" | "blocked" | "off" | "on" | "working";

const preferenceKey = "blynkchat:push";

export function pushSupported() {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

function keyBytes(base64Url: string) {
  const padded = `${base64Url}${"=".repeat((4 - (base64Url.length % 4)) % 4)}`;
  const binary = atob(padded.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let index = 0; index < binary.length; index += 1)
    bytes[index] = binary.charCodeAt(index);
  return bytes;
}

function sameKey(subscription: PushSubscription, publicKey: string) {
  const current = subscription.options.applicationServerKey;
  if (!current) return false;
  const expected = keyBytes(publicKey);
  const actual = new Uint8Array(current);
  return (
    actual.length === expected.length &&
    actual.every((byte, index) => byte === expected[index])
  );
}

export function registerWorker() {
  return navigator.serviceWorker.register("/sw.js", { scope: "/" });
}

async function saveSubscription(subscription: PushSubscription) {
  const json = subscription.toJSON();
  const p256dh = json.keys?.p256dh;
  const auth = json.keys?.auth;
  if (!json.endpoint || !p256dh || !auth) return false;
  const result = await subscribeToPush({
    endpoint: json.endpoint,
    p256dh,
    auth,
    userAgent: navigator.userAgent.slice(0, 300),
  });
  return result.ok;
}

async function subscribe(publicKey: string) {
  const registration = await registerWorker();
  await navigator.serviceWorker.ready;
  const existing = await registration.pushManager.getSubscription();
  if (existing && sameKey(existing, publicKey)) return existing;
  if (existing) await existing.unsubscribe();
  return registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: keyBytes(publicKey),
  });
}

export async function currentPushStatus(): Promise<PushStatus> {
  if (!pushSupported()) return "unsupported";
  if (Notification.permission === "denied") return "blocked";
  if (Notification.permission !== "granted") return "off";
  const registration = await navigator.serviceWorker.getRegistration("/");
  const subscription = await registration?.pushManager.getSubscription();
  return subscription && localStorage.getItem(preferenceKey) !== "off"
    ? "on"
    : "off";
}

export async function enablePush(publicKey: string): Promise<PushStatus> {
  if (!pushSupported()) return "unsupported";
  const permission = await Notification.requestPermission();
  if (permission === "denied") return "blocked";
  if (permission !== "granted") return "off";
  const subscription = await subscribe(publicKey);
  const saved = await saveSubscription(subscription);
  if (!saved) return "off";
  localStorage.setItem(preferenceKey, "on");
  return "on";
}

export async function disablePush(): Promise<PushStatus> {
  if (!pushSupported()) return "unsupported";
  localStorage.setItem(preferenceKey, "off");
  const registration = await navigator.serviceWorker.getRegistration("/");
  const subscription = await registration?.pushManager.getSubscription();
  if (subscription) {
    await unsubscribeFromPush({ endpoint: subscription.endpoint });
    await subscription.unsubscribe();
  }
  return "off";
}

export async function syncPush(publicKey: string) {
  if (!pushSupported()) return;
  await registerWorker();
  if (
    Notification.permission !== "granted" ||
    localStorage.getItem(preferenceKey) === "off"
  )
    return;
  const subscription = await subscribe(publicKey);
  await saveSubscription(subscription);
  localStorage.setItem(preferenceKey, "on");
}

export function promptDismissed() {
  return localStorage.getItem(`${preferenceKey}:prompt`) === "dismissed";
}

export function dismissPrompt() {
  localStorage.setItem(`${preferenceKey}:prompt`, "dismissed");
}
