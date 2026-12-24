-- Base reference data for the FR, DE and ES editions (2026-12-24). Harmless while an edition is switched off
-- (NEXT_PUBLIC_EDITIONS): no pages, no offers. Same five services as TR/US (lib/ingest/normalize.ts).
-- Plan prices stay NULL: the API does not provide them and we never guess.
INSERT OR IGNORE INTO "country" ("code", "name", "ui_langs") VALUES ('FR', 'France', '["en"]');
INSERT OR IGNORE INTO "country" ("code", "name", "ui_langs") VALUES ('DE', 'Deutschland', '["en"]');
INSERT OR IGNORE INTO "country" ("code", "name", "ui_langs") VALUES ('ES', 'España', '["en"]');
INSERT OR IGNORE INTO "service_country" ("service_id", "country_code", "has_ads_tier") SELECT "id", 'FR', false FROM "service" WHERE "slug" IN ('netflix', 'prime-video', 'disney-plus', 'hbo-max', 'crunchyroll');
INSERT OR IGNORE INTO "service_country" ("service_id", "country_code", "has_ads_tier") SELECT "id", 'DE', false FROM "service" WHERE "slug" IN ('netflix', 'prime-video', 'disney-plus', 'hbo-max', 'crunchyroll');
INSERT OR IGNORE INTO "service_country" ("service_id", "country_code", "has_ads_tier") SELECT "id", 'ES', false FROM "service" WHERE "slug" IN ('netflix', 'prime-video', 'disney-plus', 'hbo-max', 'crunchyroll');
