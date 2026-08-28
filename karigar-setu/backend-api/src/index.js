import Fastify from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";

import artisanRoutes from "./routes/artisans.js";
import productRoutes from "./routes/products.js";
import channelRoutes from "./routes/channels.js";
import orderRoutes from "./routes/orders.js";
import searchRoutes from "./routes/search.js";
import adminRoutes from "./routes/admin.js";

const app = Fastify({ logger: true });

await app.register(cors, { origin: true });
await app.register(multipart, { limits: { fileSize: 15 * 1024 * 1024 } }); // 15MB, for compressed photo/voice uploads

app.get("/health", async () => ({ status: "ok", service: "karigar-setu-backend" }));

await app.register(artisanRoutes);
await app.register(productRoutes);
await app.register(channelRoutes);
await app.register(orderRoutes);
await app.register(searchRoutes);
await app.register(adminRoutes);

const port = Number(process.env.PORT) || 4000;
app.listen({ port, host: "0.0.0.0" }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});
