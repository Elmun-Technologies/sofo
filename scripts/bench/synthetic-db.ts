/**
 * Fills a throwaway SQLite file with a large synthetic catalogue, to measure the site at the 12-month
 * volume (PRD: ≈ 30 000 URLs). Never run it against a real database — it refuses an existing file.
 *
 *   pnpm exec tsx scripts/bench/synthetic-db.ts .cache/bench/big.db [titles=10000]
 */
import { existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type BetterSqlite3 from "better-sqlite3";
import { applyMigrations } from "../../lib/d1-setup";
import { nodeRequire } from "../../lib/runtime";
import { slugify } from "../../lib/slug";
import { openSqliteFile } from "../../lib/sqlite-file";

const WORDS = "kayıp şehir gece yıldız deniz kırmızı orman sessiz son kral ada rüya zaman gölge ateş kapı yol altın mavi fırtına kış bahar oyun sır avcı köprü ayna duman yankı taş".split(" ");
const EN = "lost city night star sea red forest silent last king island dream time shadow fire door road golden blue storm winter spring game secret hunter bridge mirror smoke echo stone".split(" ");
const GENRES = ["Action", "Comedy", "Drama", "Animation", "Family", "Thriller", "Science Fiction", "Romance", "Crime", "Horror"];

async function main() {
  const [file, countArg] = process.argv.slice(2);
  if (!file) throw new Error("usage: synthetic-db.ts <new file> [titles]");
  const path = resolve(file);
  if (existsSync(path)) throw new Error(`${path} exists — delete it first`);
  mkdirSync(dirname(path), { recursive: true });
  const n = Number(countArg) || 10_000;

  const setup = openSqliteFile(path);
  await applyMigrations(setup.db);
  setup.close();

  const Database = nodeRequire<typeof BetterSqlite3>("better-sqlite3");
  const db = new Database(path);
  let seed = 7;
  const rnd = (max: number) => (seed = (seed * 48271) % 2147483647) % max; // deterministic
  const now = new Date().toISOString();
  const services = db.prepare("SELECT id FROM service").all() as { id: number }[];
  const title = db.prepare(`INSERT INTO title (id, tmdb_id, type, original_title, original_lang, year, runtime_min, tmdb_score, popularity, poster_path, backdrop_path, genres, is_animation, is_kids, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  const loc = db.prepare(`INSERT INTO title_localization (title_id, lang, name, alt_names, overview, slug) VALUES (?,?,?,?,?,?)`);
  const offer = db.prepare(`INSERT INTO offer (id, title_id, country_code, service_id, type, quality, url, leaving_at, source, first_seen_at, checked_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)`);
  const lang = db.prepare(`INSERT INTO offer_language (offer_id, lang, kind, status) VALUES (?,?,?,'confirmed_yes')`);
  const season = db.prepare(`INSERT INTO season (title_id, number, episode_count) VALUES (?,?,?)`);
  const person = db.prepare(`INSERT INTO person (id, tmdb_id, name, slug) VALUES (?,?,?,?)`);
  const credit = db.prepare(`INSERT INTO credit (title_id, person_id, job, "order") VALUES (?,?,'Actor',?)`);
  const event = db.prepare(`INSERT INTO availability_event (title_id, country_code, service_id, type, offer_type, occurred_at) VALUES (?,?,?,'added','subscription',?)`);

  db.transaction(() => {
    const people = n * 2;
    for (let i = 1; i <= people; i++) person.run(i, i, `${EN[rnd(30)]} ${EN[rnd(30)]} ${i}`, `person-${i}`);
    let offerId = 0;
    for (let i = 1; i <= n; i++) {
      const pick = Array.from({ length: 2 + rnd(3) }, () => rnd(30));
      const tail = i % 7 === 0 ? ` ${i}` : "";
      const tr = pick.map((w) => WORDS[w]).join(" ") + tail;
      const en = pick.map((w) => EN[w]).join(" ") + tail;
      const type = i % 3 === 0 ? "tv" : "movie";
      title.run(i, i, type, en, "en", 1980 + rnd(46), 70 + rnd(90), 5 + rnd(50) / 10, rnd(100000) / 100, "/x.jpg", "/y.jpg", JSON.stringify([GENRES[rnd(10)], GENRES[rnd(10)]]), i % 8 === 0 ? 1 : 0, i % 9 === 0 ? 1 : 0, now);
      loc.run(i, "tr", tr, "[]", `Özet ${i}`, `${slugify(tr)}-${i}`);
      loc.run(i, "en", en, "[]", `Overview ${i}`, `${slugify(en)}-${i}`);
      for (const country of ["TR", "US"]) {
        const contentLang = country === "TR" ? "tr" : "en";
        for (let k = 0; k < 1 + rnd(2); k++) {
          const at = new Date(Date.now() - rnd(300) * 86_400_000).toISOString();
          const service = services[(i + k) % services.length]!.id;
          const leaving = i % 40 === 0 ? new Date(Date.now() + rnd(20) * 86_400_000).toISOString() : null;
          offer.run(++offerId, i, country, service, "subscription", "hd", "https://example.com/", leaving, "streaming_availability", at, now);
          if (rnd(3)) lang.run(offerId, contentLang, "audio");
          lang.run(offerId, contentLang, "subtitle");
          event.run(i, country, service, at);
        }
      }
      if (type === "tv") for (let s = 1; s <= 1 + rnd(4); s++) season.run(i, s, 8 + rnd(10));
      const cast = new Set(Array.from({ length: 6 }, () => 1 + rnd(people)));
      [...cast].forEach((p, k) => credit.run(i, p, k));
    }
  })();
  db.close();
  console.log(`${path}: ${n} titles`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
