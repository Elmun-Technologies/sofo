import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SearchIcon } from "@/components/icons";
import { ValueHero } from "@/components/value/layout";
import { buttonClass } from "@/components/ui/button";
import { ChipLink, ChipRow } from "@/components/ui/chip";
import { CopyCode } from "@/components/widget/copy-code";
import { getCards, availableWhere, type TitleCard } from "@/lib/catalog";
import { getEdition, paths } from "@/lib/editions";
import { EMBED_HEIGHT, embedPath, embedSnippet, type WidgetTheme } from "@/lib/embed/widget";
import { dubTerm } from "@/lib/lang";
import { searchAll } from "@/lib/search";
import { buildAlternates } from "@/lib/seo/hreflang";
import { robotsForPage } from "@/lib/seo/robots";
import { siteUrl } from "@/lib/site";

// Reads searchParams → rendered per request (ADR 0002).
export const dynamic = "force-dynamic";

const first = (v: string | string[] | undefined) => (typeof v === "string" ? v : Array.isArray(v) ? (v[0] ?? "") : "");

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/widget">): Promise<Metadata> {
  const e = getEdition((await params).lang);
  if (!e) return {};
  const filtered = Object.keys(await searchParams).length > 0;
  return {
    title: "Where-to-watch widget for your site",
    description: `Free card for blogs and news sites: where a movie or series is streaming legally in ${e.countryName}, with ${dubTerm(e.contentLang)} confirmed. Updates by itself, no scripts or cookies.`,
    alternates: buildAlternates(e.routes.widget, { [e.hreflang]: e.routes.widget }),
    robots: robotsForPage(!filtered),
  };
}

export default async function WidgetPage({ params, searchParams }: PageProps<"/[lang]/widget">) {
  const e = getEdition((await params).lang);
  if (!e) notFound();
  const sp = await searchParams;
  const q = first(sp.q).trim().slice(0, 100);
  const theme: WidgetTheme = first(sp.theme) === "dark" ? "dark" : "light";
  const pick = first(sp.title);
  const found: TitleCard[] = q ? (await searchAll(e, q, { limit: 6, groupLimit: 0 })).titles : await getCards(e, availableWhere(e), { take: 6 });
  const card = found.find((c) => `${c.type}-${c.slug}` === pick) ?? found[0];
  const href = (next: { title?: string; theme?: WidgetTheme }) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    const title = next.title ?? (card ? `${card.type}-${card.slug}` : "");
    if (title) p.set("title", title);
    if ((next.theme ?? theme) === "dark") p.set("theme", "dark");
    return `${e.routes.widget}?${p}`;
  };
  const path = card ? embedPath(e, card.type, card.slug, theme) : null;

  return (
    <div className="bento-page pb-6 md:pb-10">
      <div className="bento-stack">
        <ValueHero
          title={
            <>
              Where to watch, <span className="text-text-3">on your site.</span>
            </>
          }
          intro={`A small card for reviews and news: which legal services in ${e.countryName} have the title, and in which language. It updates by itself, and it has no scripts, cookies or ads.`}
        >
          <form action={e.routes.widget} role="search" className="flex max-w-[640px] flex-col gap-2.5 sm:flex-row">
            <label htmlFor="widget-q" className="sr-only">
              Movie or series
            </label>
            <input
              id="widget-q"
              name="q"
              type="text"
              maxLength={100}
              defaultValue={q}
              placeholder="Movie or series"
              autoComplete="off"
              className="h-[52px] w-full min-w-0 shrink-0 sm:w-auto sm:flex-1 rounded-[14px] bg-surface px-5 text-base text-text ring-1 ring-hairline ring-inset placeholder:text-text-3 focus:ring-2 focus:ring-text focus:outline-none"
            />
            {theme === "dark" ? <input type="hidden" name="theme" value="dark" /> : null}
            <button type="submit" className={buttonClass("accent", "lg")}>
              <SearchIcon className="size-5" />
              Find
            </button>
          </form>
        </ValueHero>

        <section aria-labelledby="code-h" className="wrap">
          {card && path ? (
            <>
              <h2 id="code-h" className="text-split text-[22px] md:text-[30px]">
                Copy <b>the code</b>
              </h2>
              <ChipRow className="mt-4">
                {found.map((c) => (
                  <ChipLink key={c.id} href={href({ title: `${c.type}-${c.slug}` })} active={c.id === card.id} scroll={false}>
                    <span lang={e.hreflang}>
                      {c.name}
                      {c.year ? ` (${c.year})` : ""}
                    </span>
                  </ChipLink>
                ))}
              </ChipRow>
              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-10">
                <div className="min-w-0">
                  <div className="mb-3 flex gap-2">
                    <ChipLink href={href({ theme: "light" })} active={theme === "light"} scroll={false}>
                      Light
                    </ChipLink>
                    <ChipLink href={href({ theme: "dark" })} active={theme === "dark"} scroll={false}>
                      Dark
                    </ChipLink>
                  </div>
                  <iframe key={path} src={path} title={`Preview: where to watch ${card.name}`} width="100%" height={EMBED_HEIGHT} style={{ maxWidth: 480, border: 0 }} />
                </div>
                <CopyCode code={embedSnippet({ origin: siteUrl().origin, path, pageUrl: new URL(paths.title(e, card.type, card.slug), siteUrl()).toString(), name: card.name })} />
              </div>
            </>
          ) : (
            <div>
              <h2 id="code-h" className="text-h2">
                No title found
              </h2>
              <p className="mt-2 text-[15px] text-text-2">
                Try another spelling, or <Link href={paths.search(e, q)} className="link">search the whole site</Link>.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
