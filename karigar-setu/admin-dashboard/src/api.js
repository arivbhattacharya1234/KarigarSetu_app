const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

async function req(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`API error ${res.status} on ${path}`);
  return res.json();
}

export const api = {
  overview: () => req("/api/admin/overview"),
  channelPerformance: () => req("/api/admin/channel-performance"),
  artisans: () => req("/api/admin/artisans"),
  products: () => req("/api/products"),
  channels: () => req("/api/channels"),
};
