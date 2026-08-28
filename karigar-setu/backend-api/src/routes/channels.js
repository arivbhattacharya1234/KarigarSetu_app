import { prisma } from "../db.js";
import { getAdapter } from "../lib/adapters/index.js";
import { buildCertificateHash, buildQrDataUrl } from "../lib/certificate.js";

// Fee transparency helper -- every screen showing price/payout must show net after fees.
function computeNet(price, channel) {
  const p = Number(price);
  const feeValue = Number(channel.feeValue);
  if (channel.feeType === "zero") return p;
  if (channel.feeType === "flat") return p * (1 - feeValue / 100);
  if (channel.feeType === "percent") return p * (1 - feeValue / 100);
  if (channel.feeType === "mixed") return p * (1 - feeValue / 100) - 0.2 * 83; // Etsy: % + $0.20 listing fee (INR approx)
  return p;
}

export default async function channelRoutes(app) {
  app.get("/api/channels", async () => prisma.channel.findMany({ orderBy: { name: "asc" } }));

  // Given a product + price, show fee/reach per channel BEFORE publishing (fee transparency).
  app.get("/api/products/:id/publish-preview", async (req, reply) => {
    const product = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!product) return reply.code(404).send({ error: "not found" });
    const channels = await prisma.channel.findMany();
    const price = product.finalPrice || product.aiPriceLow || 0;

    return channels.map((c) => ({
      channel: c.name,
      status: c.status,
      feeType: c.feeType,
      feeValue: Number(c.feeValue),
      grossPrice: Number(price),
      netToArtisan: Math.round(computeNet(price, c) * 100) / 100,
    }));
  });

  // Publish everywhere: generate the certificate + fan out to every toggled channel via its adapter.
  app.post("/api/products/:id/publish", async (req, reply) => {
    const { channelNames } = req.body; // e.g. ["native", "india_handmade", "etsy"]
    if (!channelNames?.length) return reply.code(400).send({ error: "channelNames required" });

    const product = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!product) return reply.code(404).send({ error: "not found" });

    // 1. Issue the authenticity certificate (tamper-evident hash + QR)
    const issuedAt = new Date();
    const hash = buildCertificateHash({ productId: product.id, artisanId: product.artisanId, issuedAt });
    const certificate = await prisma.certificate.create({
      data: {
        productId: product.id,
        artisanId: product.artisanId,
        issuedAt,
        hash,
        qrPayload: "", // filled below once we have the certificate id
      },
    });
    const { verifyUrl, dataUrl } = await buildQrDataUrl(certificate.id);
    await prisma.certificate.update({ where: { id: certificate.id }, data: { qrPayload: verifyUrl } });

    // 2. Fan out to each requested channel through its adapter
    const results = [];
    for (const name of channelNames) {
      const channel = await prisma.channel.findUnique({ where: { name } });
      if (!channel) continue;
      let syncResult;
      try {
        syncResult = await getAdapter(name).publish(product);
      } catch (err) {
        syncResult = { status: "failed" };
      }
      const sync = await prisma.listingChannelSync.upsert({
        where: { productId_channelId: { productId: product.id, channelId: channel.id } },
        create: {
          productId: product.id,
          channelId: channel.id,
          status: syncResult.status,
          externalListingUrl: syncResult.externalListingUrl,
          lastSyncedAt: new Date(),
        },
        update: {
          status: syncResult.status,
          externalListingUrl: syncResult.externalListingUrl,
          lastSyncedAt: new Date(),
        },
      });
      results.push(sync);
    }

    await prisma.product.update({
      where: { id: product.id },
      data: { status: "live", certificateId: certificate.id },
    });

    return reply.code(201).send({
      certificate: { ...certificate, qrPayload: verifyUrl, qrDataUrl: dataUrl },
      syncs: results,
    });
  });

  // Public, no-auth certificate verification page data (buyer-facing, QR-scannable).
  app.get("/api/certificates/:id/verify", async (req, reply) => {
    const cert = await prisma.certificate.findUnique({
      where: { id: req.params.id },
      include: { product: true, artisan: true },
    });
    if (!cert) return reply.code(404).send({ error: "certificate not found" });
    return {
      valid: true,
      issuedAt: cert.issuedAt,
      artisanName: cert.artisan.name,
      craftCluster: cert.artisan.craftCluster,
      region: cert.artisan.region,
      productTitle: cert.product.finalTitle,
      hash: cert.hash,
    };
  });
}
