import crypto from "node:crypto";

const ALGO = "aes-256-gcm";
const SECRET = crypto.createHash("sha256").update(process.env.BANK_DETAILS_SECRET || "dev_secret").digest();

// Encrypts artisan bank details at rest (non-functional requirement: encrypted phone/bank data).
export function encrypt(plainTextObj) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, SECRET, iv);
  const data = Buffer.from(JSON.stringify(plainTextObj), "utf8");
  const enc = Buffer.concat([cipher.update(data), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, enc]); // stored as BYTEA
}

export function decrypt(buf) {
  if (!buf) return null;
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const enc = buf.subarray(28);
  const decipher = crypto.createDecipheriv(ALGO, SECRET, iv);
  decipher.setAuthTag(tag);
  const dec = Buffer.concat([decipher.update(enc), decipher.final()]);
  return JSON.parse(dec.toString("utf8"));
}
