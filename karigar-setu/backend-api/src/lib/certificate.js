import crypto from "node:crypto";
import QRCode from "qrcode";

const CERT_SECRET = process.env.JWT_SECRET || "dev_secret";
const PUBLIC_BASE_URL = process.env.PUBLIC_BASE_URL || "http://localhost:4000";

// Tamper-evident certificate: hash = sha256(productId + artisanId + issuedAt + secret)
export function buildCertificateHash({ productId, artisanId, issuedAt }) {
  return crypto
    .createHash("sha256")
    .update(`${productId}:${artisanId}:${issuedAt.toISOString()}:${CERT_SECRET}`)
    .digest("hex");
}

export function verifyCertificateHash({ productId, artisanId, issuedAt, hash }) {
  const expected = buildCertificateHash({ productId, artisanId, issuedAt });
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(hash));
}

export async function buildQrDataUrl(certificateId) {
  const verifyUrl = `${PUBLIC_BASE_URL}/api/certificates/${certificateId}/verify`;
  const dataUrl = await QRCode.toDataURL(verifyUrl, { margin: 1, width: 320 });
  return { verifyUrl, dataUrl };
}
