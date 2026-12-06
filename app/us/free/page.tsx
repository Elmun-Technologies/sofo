import type { Metadata } from "next";
import { UsHub } from "@/components/us/us-hub";
import { usPaths } from "@/lib/us/edition";
import { PdGrid } from "@/components/pd/pd-card";
import { BentoHead } from "@/components/ui/bento-head";
import { getPdHub, pdPaths } from "@/lib/queries/public-domain";
import { freeWhere, getFreeHub, hasIndexableUsTitle, type FreeHubFilter } from "@/lib/queries/us";
import { robotsForPage } from "@/lib/seo/robots";

// Reads the database at request time (no DB at build — ADR 0002).
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const TYPES = { movies: "movie", series: "tv" } as const;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function parse(sp: Record<string, string | string[] | undefined>): FreeHubFilter & { filtered: boolean } {
  const t = one(sp.type);
  const service = one(sp.service);
  const raw = Number(one(sp.page) ?? 1);
  const page = Number.isInteger(raw) && raw >= 1 && raw <= 10_000 ? raw : 1;
  return {
    type: t && t in TYPES ? TYPES[t as keyof typeof TYPES] : undefined,
    service: service && /^[a-z0-9-]{2,40}$/.test(service) ? service : undefined,
    spanish: one(sp.audio) === "spanish",
    page,
    filtered: Object.keys(sp).length > 0,
  };
}

function hubHref(f: { type?: "movie" | "tv"; service?: string; spanish?: boolean; page?: number }) {
  const q = new URLSearchParams();
  if (f.type) q.set("type", f.type === "movie" ? "movies" : "series");
  if (f.service) q.set("service", f.service);
  if (f.spanish) q.set("audio", "spanish");
  if (f.page && f.page > 1) q.set("page", String(f.page));
  const s = q.toString();
  return s ? `${usPaths.free}?${s}` : usPaths.free;
}

const FAQ = [
  {
    q: "Is it legal to watch movies for free on these services?",
    a: "Yes. Every title here is offered by the streaming service itself — free, or free with ads — under its own license for the United States. Sofo only links to legal services, never to pirate sites or re-uploads.",
  },
  {
    q: "Why is a movie free on one service and paid on another?",
    a: "Each service licenses titles separately: an ad-supported service can carry a movie for free while a subscription service has it in its plan. Every title page lists all of them, cheapest first.",
  },
  {
    q: "Can I watch free movies in Spanish?",
    a: "Choose “Spanish audio”: we show a title only when the free service itself confirms a Spanish audio track for it in the United States.",
  },
  {
    q: "What are public-domain movies?",
    a: "Films whose US copyright has ended. They are free for everyone, and Sofo plays them from the Internet Archive. Each 1 January a new year's films join.",
  },
];

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const f = parse(await searchParams);
  return {
    title: { absolute: "Watch movies and series free, legally — free streaming in the US · sofo" },
    description:
      "Movies and series you can stream free in the United States on ad-supported services like Tubi, Pluto TV and The Roku Channel, plus public-domain classics. Legal services only, with the date we last checked.",
    alternates: { canonical: usPaths.free, languages: { "en-US": usPaths.free } },
    // Filters and later pages are for people, not for the index.
    robots: robotsForPage(!f.filtered && (await hasIndexableUsTitle({ where: freeWhere }))),
  };
}

export default async function FreeHub({ searchParams }: Props) {
  const f = parse(await searchParams);
  const [hub, pd] = await Promise.all([getFreeHub(f), getPdHub(new Date())]);
  const classics = pd.features.slice(0, 6);

  return (
    <UsHub
      current="free"
      crumb="Free"
      title={
        <>
          Watch free — <b>legally</b>
        </>
      }
      intro="Movies and series you can stream free in the United States, on ad-supported services like Tubi, Pluto TV and The Roku Channel — plus public-domain classics. Legal services only, never pirate copies."
      lastChecked={hub.lastChecked}
      heroCards={hub.cards}
      groups={[
        {
          label: "Type",
          chips: [
            { href: hubHref({ ...f, type: undefined, page: 1 }), label: "All", active: !f.type },
            { href: hubHref({ ...f, type: "movie", page: 1 }), label: "Movies", active: f.type === "movie" },
            { href: hubHref({ ...f, type: "tv", page: 1 }), label: "Series", active: f.type === "tv" },
            { href: hubHref({ ...f, spanish: !f.spanish, page: 1 }), label: "Spanish audio", active: f.spanish, dot: "bg-dub" },
          ],
        },
        ...(hub.services.length
          ? [
              {
                label: "Service",
                chips: [
                  { href: hubHref({ ...f, service: undefined, page: 1 }), label: "Every free service", active: !f.service },
                  ...hub.services.map((s) => ({ href: hubHref({ ...f, service: s.slug, page: 1 }), label: s.name, active: f.service === s.slug })),
                ],
              },
            ]
          : []),
      ]}
      gridLabel="Free to watch"
      cards={hub.cards}
      empty={
        <>
          No free title {f.type || f.service || f.spanish ? "for this filter " : ""}yet. We add titles as the free services list them
          {classics.length ? " — meanwhile, the public-domain classics below are free for everyone" : ""}.
        </>
      }
      prevHref={f.page > 1 ? hubHref({ ...f, page: f.page - 1 }) : undefined}
      nextHref={hub.hasMore ? hubHref({ ...f, page: f.page + 1 }) : undefined}
      faq={FAQ}
      after={
        classics.length ? (
          <section aria-labelledby="classics" className="bento p-5 md:p-7">
            <BentoHead id="classics" title="Free forever:" bold="public-domain classics" sub="Play them right here, from the Internet Archive" href={pdPaths.hub} linkLabel="All public domain movies" className="mb-5" />
            <PdGrid cards={classics} />
          </section>
        ) : null
      }
    />
  );
}
