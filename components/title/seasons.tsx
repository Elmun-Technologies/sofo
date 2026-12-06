import Link from "next/link";
import { StarIcon } from "@/components/icons";
import { PosterImage } from "@/components/ui/poster-image";
import { paths, type Edition } from "@/lib/editions";
import { formatDate } from "@/lib/format";
import { dubTerm } from "@/lib/lang";
import type { TitlePageData } from "@/lib/queries/title";

/** Series: season tabs (link to season pages) + episodes of the newest season with episodes. */
export function Seasons({ data, edition }: { data: TitlePageData; edition: Edition }) {
  const seasons = data.title.seasons;
  if (seasons.length === 0) return null;
  const lang = edition.contentLang;
  const dubStatus = (s: (typeof seasons)[number]) => {
    const st = s.offers.flatMap((o) => o.languages.filter((l) => l.kind === "audio" && l.lang === lang).map((l) => l.status));
    return st.includes("confirmed_yes") ? "yes" : st.includes("confirmed_no") ? "no" : "unknown";
  };
  const shown = [...seasons].reverse().find((s) => s.episodes.length > 0);
  // Language data is ingested per title for now; without season-level offers, show facts, not "not confirmed" × N.
  const perSeason = seasons.some((s) => s.offers.length > 0);
  const facts = (s: (typeof seasons)[number]) =>
    [s.episodeCount ? `${s.episodeCount} episodes` : null, s.airDate ? String(s.airDate.getUTCFullYear()) : null].filter(Boolean).join(" · ");

  return (
    <div>
      <ul className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-3 md:gap-3.5 md:overflow-visible md:px-0 xl:grid-cols-4">
        {[...seasons].reverse().map((s) => {
          const d = dubStatus(s);
          const poster = s.posterPath ?? data.title.posterPath;
          return (
            <li key={s.id} className="w-[250px] shrink-0 md:w-auto">
              <Link
                href={paths.season(edition, data.local.slug, s.number)}
                className="group grid grid-cols-[84px_minmax(0,1fr)] items-center gap-3.5 rounded-[20px] bg-[#f6f7f9] p-2.5 text-text ring-1 ring-[#eceef1] ring-inset transition-colors hover:bg-[#eef0f3] hover:text-text"
              >
                <span className="relative block overflow-hidden rounded-[14px]">
                  <PosterImage path={poster} alt="" sizes="84px" className="!rounded-[14px]" />
                  <span aria-hidden="true" className="numeral-outline absolute bottom-1.5 left-2 text-[34px] [-webkit-text-stroke:1.5px_#ffffff]">
                    {s.number}
                  </span>
                </span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="text-[17px] font-extrabold">Season {s.number}</span>
                  <span className="tnum text-xs text-text-3">{facts(s) || "\u00a0"}</span>
                  {perSeason ? (
                    <span lang={d === "yes" ? edition.hreflang : undefined} className={`inline-flex items-center gap-1 text-xs font-semibold ${d === "yes" ? "text-dub" : d === "no" ? "text-text-3" : "text-leaving"}`}>
                      <span aria-hidden="true" className={`size-1.5 rounded-full ${d === "yes" ? "bg-dub" : d === "no" ? "bg-text-3" : "bg-leaving"}`} />
                      {d === "yes" ? dubTerm(lang) : d === "no" ? "no dub" : "dub not confirmed"}
                    </span>
                  ) : null}
                  <span className="text-[13px] font-extrabold text-accent-text">
                    Episodes <span aria-hidden="true">→</span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {shown ? (
        <div className="mt-5 md:mt-6">
          <h3 className="mb-3 text-[15px] font-extrabold">
            Season {shown.number} <span className="font-medium text-text-3">· latest episodes</span>
          </h3>
          <ol className="divide-y divide-[#eceef1] overflow-hidden rounded-[18px] border border-[#e3e5e9]">
            {shown.episodes.slice(0, 6).map((ep) => (
              <li key={ep.id} className="flex items-center gap-4 px-4 py-3 md:px-5">
                <span className="tnum w-7 shrink-0 text-sm font-extrabold text-text-3">{ep.number}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">{ep.name}</span>
                  <span className="text-xs text-text-3">
                    {ep.airDate ? formatDate(ep.airDate) : ""} {ep.runtimeMin ? `· ${ep.runtimeMin}m` : ""}
                  </span>
                </span>
                {ep.tmdbScore ? (
                  <span className="tnum inline-flex items-center gap-1 text-xs font-semibold text-text-2">
                    <StarIcon className="size-3 text-[#f59e0b]" />
                    {Number(ep.tmdbScore).toFixed(1)}
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
          <Link href={paths.season(edition, data.local.slug, shown.number)} className="mt-4 inline-flex h-10 items-center gap-2 rounded-[12px] bg-[#111317] px-4 text-[13px] font-extrabold text-white hover:text-white">
            All episodes of season {shown.number}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      ) : null}
    </div>
  );
}
