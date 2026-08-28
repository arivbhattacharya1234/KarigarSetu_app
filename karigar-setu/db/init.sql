-- Karigar Setu -- core schema (matches Prisma models 1:1)
-- pgvector powers the search/recommendation embeddings (avoids standing up a separate vector DB service).

CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS artisans (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name             TEXT NOT NULL,
  phone            TEXT UNIQUE NOT NULL,
  preferred_language TEXT NOT NULL DEFAULT 'hi',
  region           TEXT,
  craft_cluster    TEXT,
  gst_or_udyam_id  TEXT,
  bank_details_enc BYTEA,
  kyc_status       TEXT NOT NULL DEFAULT 'pending',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS channels (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT UNIQUE NOT NULL,
  fee_type    TEXT NOT NULL,
  fee_value   NUMERIC(6,3) NOT NULL DEFAULT 0,
  status      TEXT NOT NULL DEFAULT 'not_connected'
);

CREATE TABLE IF NOT EXISTS products (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artisan_id       UUID NOT NULL REFERENCES artisans(id) ON DELETE CASCADE,
  photo_urls       TEXT[] NOT NULL DEFAULT '{}',
  voice_note_url   TEXT,
  ai_title         TEXT,
  ai_description   TEXT,
  ai_category      TEXT,
  ai_materials     TEXT[] DEFAULT '{}',
  ai_region        TEXT,
  ai_tags          TEXT[] DEFAULT '{}',
  ai_price_low     NUMERIC(10,2),
  ai_price_high    NUMERIC(10,2),
  ai_price_reason  TEXT,
  final_title       TEXT,
  final_description TEXT,
  final_price       NUMERIC(10,2),
  final_tags        TEXT[] DEFAULT '{}',
  status           TEXT NOT NULL DEFAULT 'draft',
  certificate_id   UUID,
  embedding        vector(384),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_embedding ON products USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX IF NOT EXISTS idx_products_artisan ON products(artisan_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);

CREATE TABLE IF NOT EXISTS certificates (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id   UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  artisan_id   UUID NOT NULL REFERENCES artisans(id) ON DELETE CASCADE,
  issued_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  hash         TEXT NOT NULL,
  qr_payload   TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS listing_channel_syncs (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id          UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  channel_id          UUID NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
  status              TEXT NOT NULL DEFAULT 'pending',
  external_listing_url TEXT,
  last_synced_at      TIMESTAMPTZ,
  UNIQUE(product_id, channel_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id   UUID NOT NULL REFERENCES products(id),
  channel_id   UUID NOT NULL REFERENCES channels(id),
  buyer_name   TEXT,
  buyer_contact TEXT,
  quantity     INT NOT NULL DEFAULT 1,
  amount       NUMERIC(10,2) NOT NULL,
  net_to_artisan NUMERIC(10,2) NOT NULL,
  status       TEXT NOT NULL DEFAULT 'placed',
  accept_by    TIMESTAMPTZ,
  ship_by      TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO channels (name, fee_type, fee_value, status) VALUES
  ('native',         'flat',    5.0,  'connected'),
  ('india_handmade', 'zero',    0.0,  'not_connected'),
  ('etsy',           'mixed',   6.5,  'not_connected'),
  ('unfade',         'zero',    0.0,  'not_connected'),
  ('kreate',         'percent', 20.0, 'not_connected')
ON CONFLICT (name) DO NOTHING;
