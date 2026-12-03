import "server-only";
import {
  createECDH,
  createPrivateKey,
  hkdfSync,
  sign,
  type KeyObject,
} from "node:crypto";
import { env } from "../env";

type VapidKeys = {
  publicKey: Buffer;
  privateKey: KeyObject;
};

const tokenTtlSeconds = 12 * 60 * 60;

function derivedPrivateScalar() {
  if (env.VAPID_PRIVATE_KEY)
    return Buffer.from(env.VAPID_PRIVATE_KEY, "base64url");
  return Buffer.from(
    hkdfSync(
      "sha256",
      env.BETTER_AUTH_SECRET,
      "blynkchat-web-push",
      "vapid-p256",
      32,
    ),
  );
}

function loadKeys(): VapidKeys {
  const scalar = derivedPrivateScalar();
  const ecdh = createECDH("prime256v1");
  ecdh.setPrivateKey(scalar);
  const publicKey = env.VAPID_PUBLIC_KEY
    ? Buffer.from(env.VAPID_PUBLIC_KEY, "base64url")
    : ecdh.getPublicKey();
  const point = ecdh.getPublicKey();
  const privateKey = createPrivateKey({
    format: "jwk",
    key: {
      kty: "EC",
      crv: "P-256",
      d: scalar.toString("base64url"),
      x: point.subarray(1, 33).toString("base64url"),
      y: point.subarray(33, 65).toString("base64url"),
    },
  });
  return { publicKey, privateKey };
}

const globalForVapid = globalThis as typeof globalThis & {
  relayVapid?: VapidKeys;
};

function keys() {
  globalForVapid.relayVapid ??= loadKeys();
  return globalForVapid.relayVapid;
}

export function vapidPublicKey() {
  return keys().publicKey.toString("base64url");
}

function subject() {
  if (env.VAPID_SUBJECT) return env.VAPID_SUBJECT;
  const site = new URL(env.BETTER_AUTH_URL);
  return site.protocol === "https:" ? site.origin : "mailto:push@localhost";
}

function encodeJson(value: object) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

export function vapidAuthorization(endpoint: string) {
  const { privateKey } = keys();
  const header = encodeJson({ typ: "JWT", alg: "ES256" });
  const claims = encodeJson({
    aud: new URL(endpoint).origin,
    exp: Math.floor(Date.now() / 1000) + tokenTtlSeconds,
    sub: subject(),
  });
  const unsigned = `${header}.${claims}`;
  const signature = sign("sha256", Buffer.from(unsigned), {
    key: privateKey,
    dsaEncoding: "ieee-p1363",
  }).toString("base64url");
  return `vapid t=${unsigned}.${signature}, k=${vapidPublicKey()}`;
}
