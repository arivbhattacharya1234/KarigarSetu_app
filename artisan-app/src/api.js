const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

async function req(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  if (!res.ok) {
    let detail = "";
    try {
      detail = (await res.json()).error || "";
    } catch {
      /* ignore */
    }
    throw new Error(detail || `Request failed (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}

export const api = {
  // Onboarding
  createArtisan: (payload) => req("/api/artisans", { method: "POST", body: JSON.stringify(payload) }),
  getArtisan: (id) => req(`/api/artisans/${id}`),

  // Home dashboard
  getProducts: (artisanId, status) =>
    req(`/api/products?${new URLSearchParams({ ...(artisanId ? { artisanId } : {}), ...(status ? { status } : {}) })}`),
  getOrders: (artisanId) => req(`/api/orders?${new URLSearchParams(artisanId ? { artisanId } : {})}`),

  // AI cataloguing capture
  createProduct: (payload) => req("/api/products", { method: "POST", body: JSON.stringify(payload) }),
  getProduct: (id) => req(`/api/products/${id}`),
  patchProduct: (id, payload) => req(`/api/products/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  indexProduct: (id) => req(`/api/products/${id}/index`, { method: "POST" }),

  // Publish everywhere
  getChannels: () => req("/api/channels"),
  publishPreview: (id) => req(`/api/products/${id}/publish-preview`),
  publish: (id, channelNames) =>
    req(`/api/products/${id}/publish`, { method: "POST", body: JSON.stringify({ channelNames }) }),

  // Buyer-side discovery
  search: (params) => req(`/api/search?${new URLSearchParams(params)}`),
  getRecommendations: (id) => req(`/api/products/${id}/recommendations`),

  // Certificate verification (public, QR target)
  verifyCertificate: (id) => req(`/api/certificates/${id}/verify`),
};

export { API_BASE };
