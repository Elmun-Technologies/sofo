import Link from "next/link";
import { dubLangOf, paths, type Edition } from "@/lib/editions";
import { formatDate } from "@/lib/format";
import { dubTerm, subTerm } from "@/lib/lang";
import type { LiveChange } from "@/lib/queries/home";

/**
 * Sitewide "live" strip under the header: the latest real availability changes, scrolling slowly.
 * Data only (availability_event) — no invented activity. Pauses on hover/focus; static under reduced motion.
 */
export function LiveTicker({ items, edition, logHref }: { items: LiveChange[]; edition: Edition; logHref: string }) {
  if (items.length < 3) return null;
  const lang = dubLangOf(edition);
  const what = (e: LiveChange) => {
    switch (e.type) {
      case "audio_added":
        return { c: "text-[#8fb4ff]", t: <>+ <span lang={edition.hreflang}>{dubTerm(lang)}</span> on {e.service}</> };
      case "subtitle_added":
        return { c: "text-[#c7cad1]", t: <>+ <span lang={edition.hreflang}>{subTerm(lang)}</span> on {e.service}</> };
      case "added":
        return { c: "text-[#3ddc97]", t: <>now on {e.service}</> };
      case "leaving_announced":
        return { c: "text-[#fbbf24]", t: <>leaving {e.service}</> };
      default:
        return { c: "text-[#f87171]", t: <>left {e.service}</> };
    }
  };
  const list = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((e) => {
        const w = what(e);
        return (
          <li key={e.id} className="flex items-center gap-2 pr-7 whitespace-nowrap">
            <span aria-hidden="true" className="size-1 rounded-full bg-white/25" />
            <Link href={paths.title(edition, e.titleType, e.slug)} tabIndex={hidden ? -1 : undefined} className="font-bold text-white hover:text-[#ff8a5c]">
              {e.name}
            </Link>
            <span className={w.c}>{w.t}</span>
            <time dateTime={e.occurredAt.toISOString()} className="tnum text-[#8d93a0]">
              {formatDate(e.occurredAt, { day: "numeric", month: "short" })}
            </time>
          </li>
        );
      })}
    </ul>
  );
  return (
    <div className="live-ticker relative z-30 border-b border-white/[0.06] bg-[#08090b]/90 text-[12.5px]">
      <div className="mx-auto flex h-9 max-w-[1440px] items-center">
        <Link href={logHref} className="z-10 flex h-full shrink-0 items-center gap-2 bg-[#08090b] pr-3 pl-4 font-extrabold tracking-[0.12em] text-white uppercase md:pl-8" lang="en">
          <span aria-hidden="true" className="live-dot" />
          Live
        </Link>
        <div className="mask-x relative min-w-0 flex-1 overflow-hidden [--mask-inset:40px]">
          <div className="live-track flex w-max">
            {list(false)}
            {list(true)}
          </div>
        </div>
      </div>
    </div>
  );
}
