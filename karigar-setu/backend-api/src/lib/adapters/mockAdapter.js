// Shared mock adapter factory for the four external channels (india_handmade, etsy, unfade, kreate).
// Phase 1: stubbed with mock responses per the brief. Phase 3: swap in a real Etsy adapter using
// Etsy's Open API v3 (OAuth2 + POST /application/shops/{shop_id}/listings) -- same publish(product)
// interface, so nothing else in the codebase needs to change.
export function makeMockAdapter(channelName) {
  return {
    name: channelName,
    async publish(product) {
      // Simulate network latency + a mock external listing id
      await new Promise((r) => setTimeout(r, 150));
      const mockId = Math.random().toString(36).slice(2, 10);
      return {
        status: "synced",
        externalListingUrl: `https://${channelName.replace(/_/g, "")}.example/listings/${mockId}`,
      };
    },
  };
}
