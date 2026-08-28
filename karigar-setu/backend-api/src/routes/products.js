import fetch from "node-fetch";
import { prisma } from "../db.js";

const AI_URL = process.env.AI_CATALOGUING_URL || "http://localhost:8001";
const SEARCH_URL = process.env.SEARCH_URL || "http://localhost:8002";

export default async function productRoutes(app) {
  // Step 1: create a draft product from photo(s) + optional voice note, and run the AI cataloguing
  // pipeline (CV category detection + LLM/template listing draft + price suggestion).
  app.post("/api/products", async (req, reply) => {
    const { artisanId, photoUrls, voiceNoteUrl, language } = req.body;
    if (!artisanId || !photoUrls?.length) {
      return reply.code(400).send({ error: "artisanId and at least one photoUrl are required" });
    }

    const artisan = await prisma.artisan.findUnique({ where: { id: artisanId } });
    if (!artisan) return reply.code(404).send({ error: "artisan not found" });

    // Draft the product row first so capture works even if the AI service is briefly unreachable
    // (offline-first requirement) -- AI fields get filled in right after, or left null for manual edit.
    let aiResult = null;
    try {
      const res = await fetch(`${AI_URL}/catalogue`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          photoUrls,
          voiceNoteUrl,
          language: language || artisan.preferredLanguage,
        }),
        timeout: 15000,
      });
      if (res.ok) aiResult = await res.json();
    } catch (err) {
      req.log.warn({ err }, "AI cataloguing service unreachable -- continuing with empty draft");
    }

    const product = await prisma.product.create({
      data: {
        artisanId,
        photoUrls,
        voiceNoteUrl,
        status: "draft",
        aiTitle: aiResult?.title,
        aiDescription: aiResult?.description,
        aiCategory: aiResult?.category,
        aiMaterials: aiResult?.materials || [],
        aiRegion: aiResult?.region,
        aiTags: aiResult?.tags || [],
        aiPriceLow: aiResult?.priceLow,
        aiPriceHigh: aiResult?.priceHigh,
        aiPriceReason: aiResult?.priceReason,
        // Pre-fill final* with AI draft so the review screen shows something editable immediately
        finalTitle: aiResult?.title,
        finalDescription: aiResult?.description,
        finalPrice: aiResult?.priceLow,
        finalTags: aiResult?.tags || [],
      },
    });

    return reply.code(201).send(product);
  });

  // Step 2: artisan edits the AI draft
  app.patch("/api/products/:id", async (req, reply) => {
    const { finalTitle, finalDescription, finalPrice, finalTags } = req.body;
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: { finalTitle, finalDescription, finalPrice, finalTags },
    });
    return product;
  });

  app.get("/api/products/:id", async (req, reply) => {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { syncs: { include: { channel: true } }, certificate: true, artisan: true },
    });
    if (!product) return reply.code(404).send({ error: "not found" });
    return product;
  });

  app.get("/api/products", async (req, reply) => {
    const { artisanId, status } = req.query;
    const products = await prisma.product.findMany({
      where: {
        ...(artisanId ? { artisanId } : {}),
        ...(status ? { status } : {}),
      },
      include: { syncs: { include: { channel: true } } },
      orderBy: { createdAt: "desc" },
    });
    return products;
  });

  // Fire-and-forget: push the product's embedding to the search service after it goes live
  app.post("/api/products/:id/index", async (req, reply) => {
    const product = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!product) return reply.code(404).send({ error: "not found" });

    try {
      await fetch(`${SEARCH_URL}/index`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          title: product.finalTitle,
          description: product.finalDescription,
          category: product.aiCategory,
          tags: product.finalTags,
          region: product.aiRegion,
        }),
      });
    } catch (err) {
      req.log.warn({ err }, "search-recommendation service unreachable");
      return reply.code(202).send({ queued: true });
    }
    return { indexed: true };
  });
}
