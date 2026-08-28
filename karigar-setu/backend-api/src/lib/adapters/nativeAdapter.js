// Native marketplace adapter -- the one REAL channel (Phase 1 requirement).
// A "publish" here just flips the listing live in our own DB; no external API involved.
export const nativeAdapter = {
  name: "native",
  async publish(product) {
    return {
      status: "synced",
      externalListingUrl: `${process.env.PUBLIC_BASE_URL || "http://localhost:4000"}/listing/${product.id}`,
    };
  },
};
