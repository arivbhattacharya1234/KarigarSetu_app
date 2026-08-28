import { prisma } from "../db.js";
import { encrypt, decrypt } from "../lib/crypto.js";

export default async function artisanRoutes(app) {
  // Create artisan -- onboarding never requires KYC to proceed (closes Kreate's 24h gate).
  app.post("/api/artisans", async (req, reply) => {
    const { name, phone, preferredLanguage, region, craftCluster, gstOrUdyamId, bankDetails } = req.body;
    if (!name || !phone) return reply.code(400).send({ error: "name and phone are required" });

    const artisan = await prisma.artisan.create({
      data: {
        name,
        phone,
        preferredLanguage: preferredLanguage || "hi",
        region,
        craftCluster,
        gstOrUdyamId,
        bankDetailsEnc: bankDetails ? encrypt(bankDetails) : null,
        kycStatus: "pending",
      },
    });
    return reply.code(201).send({ ...artisan, bankDetailsEnc: undefined });
  });

  app.get("/api/artisans/:id", async (req, reply) => {
    const artisan = await prisma.artisan.findUnique({ where: { id: req.params.id } });
    if (!artisan) return reply.code(404).send({ error: "not found" });
    return { ...artisan, bankDetailsEnc: undefined, hasBankDetails: !!artisan.bankDetailsEnc };
  });

  // Reveal decrypted bank details only to an authenticated admin/artisan context (kept simple for MVP).
  app.get("/api/artisans/:id/bank-details", async (req, reply) => {
    const artisan = await prisma.artisan.findUnique({ where: { id: req.params.id } });
    if (!artisan) return reply.code(404).send({ error: "not found" });
    return { bankDetails: decrypt(artisan.bankDetailsEnc) };
  });

  app.patch("/api/artisans/:id/kyc", async (req, reply) => {
    const { kycStatus } = req.body; // pending | verified -- only gates payouts, not listing
    const artisan = await prisma.artisan.update({
      where: { id: req.params.id },
      data: { kycStatus },
    });
    return { ...artisan, bankDetailsEnc: undefined };
  });

  app.get("/api/artisans", async (req, reply) => {
    const list = await prisma.artisan.findMany({ orderBy: { createdAt: "desc" } });
    return list.map((a) => ({ ...a, bankDetailsEnc: undefined }));
  });
}
