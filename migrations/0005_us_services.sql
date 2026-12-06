-- US data-only region (lib/ingest/regions.ts US_REGION, 2026-12-06): country US + the services the
-- Streaming Availability API covers in the United States (docs.movieofthenight.com/guide/countries-and-services).
-- Shared services (Netflix, Prime Video, Disney+, HBO Max, Crunchyroll) keep their TR rows from 0002.
-- Plan prices stay NULL: the API does not provide them and we never guess.
INSERT OR IGNORE INTO "country" ("code", "name", "ui_langs") VALUES ('US', 'United States', '["en","es"]');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('hulu', 'Hulu');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('apple-tv', 'Apple TV');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('peacock', 'Peacock');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('paramount-plus', 'Paramount+');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('tubi', 'Tubi');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('pluto-tv', 'Pluto TV');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('roku-channel', 'The Roku Channel');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('starz', 'Starz');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('amc-plus', 'AMC+');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('shudder', 'Shudder');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('britbox', 'BritBox');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('acorn-tv', 'Acorn TV');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('criterion-channel', 'The Criterion Channel');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('mubi', 'Mubi');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('kanopy', 'Kanopy');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('curiosity-stream', 'Curiosity Stream');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('discovery-plus', 'Discovery+');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('globoplay', 'Globoplay');
INSERT OR IGNORE INTO "service" ("slug", "name") VALUES ('zee5', 'Zee5');
INSERT OR IGNORE INTO "service_country" ("service_id", "country_code", "has_ads_tier") SELECT "id", 'US', false FROM "service" WHERE "slug" IN ('netflix', 'prime-video', 'disney-plus', 'hbo-max', 'hulu', 'apple-tv', 'peacock', 'paramount-plus', 'tubi', 'pluto-tv', 'roku-channel', 'crunchyroll', 'starz', 'amc-plus', 'shudder', 'britbox', 'acorn-tv', 'criterion-channel', 'mubi', 'kanopy', 'curiosity-stream', 'discovery-plus', 'globoplay', 'zee5');
