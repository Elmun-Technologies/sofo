import Link from "next/link";
import { FreeBadge, LeavingBadge } from "@/components/ui/badges";
import { PosterImage } from "@/components/ui/poster-image";
import { pdPaths, type PdCard } from "@/lib/queries/public-domain";

export const shortDate = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Poster tile for the public-domain section: "free" now, or the date it becomes free. */
export function PdPosterCard({ card, priority }: { card: PdCard; priority?: boolean }) {
  const meta = [card.year, card.runtime ? `${card.runtime} min` : null, card.sound === "silent" ? "silent" : null].filter(Boolean).join(" · ");
  return (
    <Link href={pdPaths.film(card.slug)} className="group block min-w-0 rounded-poster hover:text-text">
      <div className="relative overflow-hidden rounded-poster">
        <PosterImage path={card.posterPath} alt={card.name} priority={priority} imgClassName="transition duration-500 ease-out group-hover:scale-[1.05]" />
        <span className="absolute top-2 left-2">{card.playable ? <FreeBadge /> : <LeavingBadge>free {shortDate(card.pdSince)}</LeavingBadge>}</span>
      </div>
      <p className="mt-2 line-clamp-2 text-[14px] leading-snug font-semibold">{card.name}</p>
      <p className="tnum mt-0.5 text-[12px] text-text-3">{meta}</p>
    </Link>
  );
}

export function PdGrid({ cards, priorityFirst = 0 }: { cards: PdCard[]; priorityFirst?: number }) {
  return (
    <ul className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 md:grid-cols-5 md:gap-x-4 lg:grid-cols-6">
      {cards.map((c, i) => (
        <li key={c.tmdbId}>
          <PdPosterCard card={c} priority={i < priorityFirst} />
        </li>
      ))}
    </ul>
  );
}
