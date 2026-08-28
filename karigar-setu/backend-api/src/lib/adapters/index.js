import { nativeAdapter } from "./nativeAdapter.js";
import { makeMockAdapter } from "./mockAdapter.js";

export const adapters = {
  native: nativeAdapter,
  india_handmade: makeMockAdapter("india_handmade"),
  etsy: makeMockAdapter("etsy"),
  unfade: makeMockAdapter("unfade"),
  kreate: makeMockAdapter("kreate"),
};

export function getAdapter(channelName) {
  const adapter = adapters[channelName];
  if (!adapter) throw new Error(`No adapter registered for channel "${channelName}"`);
  return adapter;
}
