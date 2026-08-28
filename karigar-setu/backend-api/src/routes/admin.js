import { prisma } from "../db.js";

// Lightweight analytics for the admin dashboard / NGO cluster-onboarding view (Phase 4 in the brief,
// exposed early so the dashboard has something real to render against).
export default async function adminRoutes(app) {
  app.get("/api/admin/overview", async () => {
    const [artisanCount, productCount, liveCount, orderCount, orders] = await Promise.all([
      prisma.artisan.count(),
      prisma.product.count(),
      prisma.product.count({ where: { status: "live" } }),
      prisma.order.count(),
      prisma.order.findMany({ select: { amount: true, netToArtisan: true } }),
    ]);
    const gmv = orders.reduce((s, o) => s + Number(o.amount), 0);
    const artisanEarnings = orders.reduce((s, o) => s + Number(o.netToArtisan), 0);

    return { artisanCount, productCount, liveCount, orderCount, gmv, artisanEarnings };
  });

  app.get("/api/admin/channel-performance", async () => {
    const syncs = await prisma.listingChannelSync.groupBy({
      by: ["channelId", "status"],
      _count: true,
    });
    const channels = await prisma.channel.findMany();
    return channels.map((c) => ({
      channel: c.name,
      synced: syncs.find((s) => s.channelId === c.id && s.status === "synced")?._count || 0,
      pending: syncs.find((s) => s.channelId === c.id && s.status === "pending")?._count || 0,
      failed: syncs.find((s) => s.channelId === c.id && s.status === "failed")?._count || 0,
    }));
  });

  app.get("/api/admin/artisans", async () => {
    return prisma.artisan.findMany({
      select: {
        id: true, name: true, phone: true, region: true, craftCluster: true,
        kycStatus: true, createdAt: true,
        _count: { select: { products: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  });
}
