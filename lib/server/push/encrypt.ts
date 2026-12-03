import "server-only";
import { createCipheriv, createECDH, hkdfSync, randomBytes } from "node:crypto";

const recordSize = 4096;
const keyInfoLabel = Buffer.from("WebPush: info\0", "latin1");
const contentKeyLabel = Buffer.from("Content-Encoding: aes128gcm\0", "latin1");
const nonceLabel = Buffer.from("Content-Encoding: nonce\0", "latin1");
const lastRecordDelimiter = Buffer.from([2]);

export type PushKeys = {
  p256dh: string;
  auth: string;
};

function derive(ikm: Buffer, salt: Buffer, info: Buffer, length: number) {
  return Buffer.from(hkdfSync("sha256", ikm, salt, info, length));
}

export function encryptPayload(payload: Buffer, keys: PushKeys) {
  const receiverKey = Buffer.from(keys.p256dh, "base64url");
  const authSecret = Buffer.from(keys.auth, "base64url");
  const sender = createECDH("prime256v1");
  const senderKey = sender.generateKeys();
  const sharedSecret = sender.computeSecret(receiverKey);
  const salt = randomBytes(16);

  const ikm = derive(
    sharedSecret,
    authSecret,
    Buffer.concat([keyInfoLabel, receiverKey, senderKey]),
    32,
  );
  const contentKey = derive(ikm, salt, contentKeyLabel, 16);
  const nonce = derive(ikm, salt, nonceLabel, 12);

  const cipher = createCipheriv("aes-128-gcm", contentKey, nonce);
  const ciphertext = Buffer.concat([
    cipher.update(Buffer.concat([payload, lastRecordDelimiter])),
    cipher.final(),
    cipher.getAuthTag(),
  ]);

  const header = Buffer.alloc(21);
  salt.copy(header, 0);
  header.writeUInt32BE(recordSize, 16);
  header.writeUInt8(senderKey.length, 20);
  return Buffer.concat([header, senderKey, ciphertext]);
}
