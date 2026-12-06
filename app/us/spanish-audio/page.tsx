import type { Metadata } from "next";
import { UsHub } from "@/components/us/us-hub";
import { usPaths } from "@/lib/us/edition";
import { getSpanishHub, hasIndexableUsTitle, type SpanishHubFilter } from "@/lib/queries/us";
import { robotsForPage } from "@/lib/seo/robots";

// Reads the database at request time (no DB at build — ADR 0002).
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const TYPES = { movies: "movie", series: "tv" } as const;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function parse(sp: Record<string, string | string[] | undefined>): SpanishHubFilter & { filtered: boolean } {
  const t = one(sp.type);
  const type = t && t in TYPES ? TYPES[t as keyof typeof TYPES] : undefined;
  const service = one(sp.service);
  const raw = Number(one(sp.page) ?? 1);
  const page = Number.isInteger(raw) && raw >= 1 && raw <= 10_000 ? raw : 1;
  return { type, service: service && /^[a-z0-9-]{2,40}$/.test(service) ? service : undefined, page, filtered: Object.keys(sp).length > 0 };
}

function hubHref(f: { type?: "movie" | "tv"; service?: string; page?: number }) {
  const q = new URLSearchParams();
  if (f.type) q.set("type", f.type === "movie" ? "movies" : "series");
  if (f.service) q.set("service", f.service);
  if (f.page && f.page > 1) q.set("page", String(f.page));
  const s = q.toString();
  return s ? `${usPaths.spanish}?${s}` : usPaths.spanish;
}

const FAQ = [
  {
    q: "How do you know a title has Spanish audio?",
    a: "We mark Spanish audio only when the streaming service itself lists a Spanish audio track for that title in the United States. If the service doesn't say, the title is not listed here — we never guess.",
  },
  {
    q: "Spanish audio or Spanish subtitles — what's the difference?",
    a: "Spanish audio means the voices are in Spanish (dubbed, or the original language). Subtitles keep the original voices and add Spanish text. Each title page shows both separately for every service.",
  },
  {
    q: "Why does a title have Spanish audio on one service but not another?",
    a: "Each service licenses its own audio tracks, so the same movie can come with Spanish audio on one platform and only English on another. That's why we check per service.",
  },
];

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const f = parse(await searchParams);
  return {
    title: { absolute: "Movies & series with Spanish audio in the US — where to stream · sofo" },
    description: "Which streaming service has it in Spanish? Movies and series with Spanish audio on US services, confirmed by each service — with subtitles, prices and the date we last checked.",
    alternates: { canonical: usPaths.spanish, languages: { "en-US": usPaths.spanish } },
    // Filters and later pages are for people, not for the index.
    robots: robotsForPage(!f.filtered && (await hasIndexableUsTitle({ spanish: true }))),
  };
}

export default async function SpanishAudioHub({ searchParams }: Props) {
  const f = parse(await searchParams);
  const hub = await getSpanishHub(f);

  return (
    <UsHub
      current="spanish"
      crumb="Spanish audio"
      title={
        <>
          Watch it in <b>Spanish</b>
        </>
      }
      intro="Movies and series with Spanish audio on US streaming services — confirmed by each service, never guessed. Open a title to see every service, subtitles and prices."
      lastChecked={hub.lastChecked}
      heroCards={hub.cards}
      groups={[
        {
          label: "Type",
          chips: [
            { href: hubHref({ service: f.service }), label: "All", active: !f.type },
            { href: hubHref({ type: "movie", service: f.service }), label: "Movies", active: f.type === "movie" },
            { href: hubHref({ type: "tv", service: f.service }), label: "Series", active: f.type === "tv" },
          ],
        },
        ...(hub.services.length
          ? [
              {
                label: "Service",
                chips: [
                  { href: hubHref({ type: f.type }), label: "Every service", active: !f.service },
                  ...hub.services.map((s) => ({ href: hubHref({ type: f.type, service: s.slug }), label: s.name, active: f.service === s.slug })),
                ],
              },
            ]
          : []),
      ]}
      gridLabel="Titles with Spanish audio"
      cards={hub.cards}
      empty={<>No title with confirmed Spanish audio {f.service || f.type ? "for this filter " : ""}yet. We add titles as the services confirm their audio tracks.</>}
      prevHref={f.page > 1 ? hubHref({ ...f, page: f.page - 1 }) : undefined}
      nextHref={hub.hasMore ? hubHref({ ...f, page: f.page + 1 }) : undefined}
      faq={FAQ}
    />
  );
}
