import fetch from "node-fetch";

const SEARCH_URL = process.env.SEARCH_URL || "http://localhost:8002";

// Backend acts as the single API gateway; the mobile/buyer app never talks to the Python
// services directly. Keeps auth, rate limiting, and API versioning in one place.
export default async function searchRoutes(app) {
  app.get("/api/search", async (req, reply) => {
    const { q, craftType, region, lang } = req.query;
    const res = await fetch(
      `${SEARCH_URL}/search?` +
        new URLSearchParams({ q: q || "", craftType: craftType || "", region: region || "", lang: lang || "en" })
    );
    if (!res.ok) return reply.code(502).send({ error: "search service error" });
    return res.json();
  });

  app.get("/api/products/:id/recommendations", async (req, reply) => {
    const res = await fetch(`${SEARCH_URL}/recommend/${req.params.id}`);
    if (!res.ok) return reply.code(502).send({ error: "search service error" });
    return res.json();
  });
}
