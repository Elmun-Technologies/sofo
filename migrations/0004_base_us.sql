-- Base reference data for the US catalogue (EN edition, IT-7, 2026-12-16).
-- Same five services as TR: the ingest service map covers only these today (lib/ingest/normalize.ts).
-- Plan prices stay NULL: the API does not provide them and we never guess.
INSERT OR IGNORE INTO "country" ("code", "name", "ui_langs") VALUES ('US', 'United States', '["en"]');
INSERT OR IGNORE INTO "service_country" ("service_id", "country_code", "has_ads_tier") SELECT "id", 'US', false FROM "service" WHERE "slug" IN ('netflix', 'prime-video', 'disney-plus', 'hbo-max', 'crunchyroll');
