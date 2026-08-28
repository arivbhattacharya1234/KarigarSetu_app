import { prisma } from "../db.js";

function computeNet(price, channel) {
  const p = Number(price);
  const feeValue = Number(channel.feeValue);
  if (channel.feeType === "zero") return p;
  if (channel.feeType === "flat" || channel.feeType === "percent") return p * (1 - feeValue / 100);
  if (channel.feeType === "mixed") return p * (1 - feeValue / 100) - 0.2 * 83;
  return p;
}

export default async function orderRoutes(app) {
  app.post("/api/orders", async (req, reply) => {
    const { productId, channelName, buyerName, buyerContact, quantity } = req.body;
    const product = await prisma.product.findUnique({ where: { id: productId } });
    const channel = await prisma.channel.findUnique({ where: { name: channelName } });
    if (!product || !channel) return reply.code(404).send({ error: "product or channel not found" });

    const qty = quantity || 1;
    const amount = Number(product.finalPrice) * qty;
    const netToArtisan = computeNet(amount, channel);

    // Kreate-inspired SLA fields -- but paired with logistics guidance in the app copy, not a bare deadline.
    const now = new Date();
    const acceptBy = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const shipBy = new Date(now.getTime() + 48 * 60 * 60 * 1000);

    const order = await prisma.order.create({
      data: {
        productId,
        channelId: channel.id,
        buyerName,
        buyerContact,
        quantity: qty,
        amount,
        netToArtisan: Math.round(netToArtisan * 100) / 100,
        acceptBy,
        shipBy,
      },
    });
    return reply.code(201).send(order);
  });

  app.patch("/api/orders/:id/status", async (req, reply) => {
    const { status } = req.body; // accepted | shipped | delivered | cancelled
    const order = await prisma.order.update({ where: { id: req.params.id }, data: { status } });
    return order;
  });

  app.get("/api/orders", async (req, reply) => {
    const { artisanId } = req.query;
    const where = artisanId ? { product: { artisanId } } : {};
    return prisma.order.findMany({
      where,
      include: { product: true, channel: true },
      orderBy: { createdAt: "desc" },
    });
  });
}
