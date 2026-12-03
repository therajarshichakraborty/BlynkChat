import "server-only";
import { encryptPayload, type PushKeys } from "./encrypt";
import { vapidAuthorization } from "./vapid";

export type PushTarget = PushKeys & { endpoint: string };

export type PushOutcome = "sent" | "gone" | "failed";

const maxPayloadBytes = 3000;
const timeToLiveSeconds = 60 * 60 * 24;

export async function sendPush(
  target: PushTarget,
  message: object,
): Promise<PushOutcome> {
  const payload = Buffer.from(JSON.stringify(message));
  if (payload.byteLength > maxPayloadBytes) return "failed";
  try {
    const response = await fetch(target.endpoint, {
      method: "POST",
      headers: {
        Authorization: vapidAuthorization(target.endpoint),
        "Content-Encoding": "aes128gcm",
        "Content-Type": "application/octet-stream",
        TTL: String(timeToLiveSeconds),
        Urgency: "high",
      },
      body: new Uint8Array(encryptPayload(payload, target)),
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 404 || response.status === 410) return "gone";
    if (!response.ok) {
      console.warn(`[relay:push] push service answered ${response.status}`);
      return "failed";
    }
    return "sent";
  } catch (error) {
    console.warn("[relay:push] could not reach the push service", error);
    return "failed";
  }
}
