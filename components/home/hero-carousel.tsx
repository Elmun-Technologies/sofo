"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import {
  ArrowUpRightIcon,
  BookmarkIcon,
  CheckIcon,
  StarIcon,
} from "@/components/icons";
import { OutboundLink } from "@/components/outbound-link";
import { track } from "@/lib/client/analytics";
import { useWatchlist } from "@/lib/client/watchlist";

export type HeroSlide = {
  id: number;
  type: "movie" | "tv";
  slug: string;
  href: string;
  name: string;
  year: number | null;
  posterPath: string | null;
  backdrop: string;
  thumb: string;
  meta: string[];
  score: number | null;
  dub: boolean;
  sub: boolean;
  free: boolean;
  /** Deterministic short answer (cheapest streaming offer); null → no "Watch on" button. */
  best: {
    service: string;
    url: string;
    type: string;
    audio: boolean;
    subtitle: boolean;
  } | null;
};

const AUTOPLAY_MS = 7000;
const REDUCE = "(prefers-reduced-motion: reduce)";

function subscribeMotion(cb: () => void) {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const motionAllowed = () => !window.matchMedia(REDUCE).matches;

/**
 * Cinema-bento hero: one large slide plus a thumbnail strip with a progress line (v3 home).
 * Slides are stacked; only the active one is focusable. Autoplay pauses on hover/focus and under reduced motion.
 */
export function HeroCarousel({
  slides,
  country,
  dubLabel,
  subLabel,
  localLang,
  saveable = true,
  where,
}: {
  slides: HeroSlide[];
  country: string;
  dubLabel: string;
  subLabel: string;
  localLang: string;
  /** Show the My-list button (editions with a My list page). */
  saveable?: boolean;
  /** Place name in the answer line ("in the US"); default: the country code. */
  where?: string;
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const motion = useSyncExternalStore(
    subscribeMotion,
    motionAllowed,
    () => false,
  );
  // Only the first backdrop ships in the HTML; the next one warms up once it has loaded, the rest on demand.
  const [visited, setVisited] = useState<ReadonlySet<number>>(
    () => new Set([0]),
  );
  const [warm, setWarm] = useState(false);
  const n = slides.length;
  const go = useCallback(
    (i: number) => {
      const next = ((i % n) + n) % n;
      setActive(next);
      setVisited((v) => (v.has(next) ? v : new Set(v).add(next)));
    },
    [n],
  );

  useEffect(() => {
    if (paused || !motion || n < 2) return;
    const t = setTimeout(() => {
      if (!document.hidden) go(active + 1);
    }, AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [active, paused, motion, go, n]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured titles"
      className="flex min-w-0 flex-col gap-2.5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="relative h-[420px] overflow-hidden rounded-[18px] md:h-[372px] md:rounded-[20px] lg:h-[392px]">
        {slides.map((s, i) => (
          <Slide
            key={s.id}
            slide={s}
            index={i}
            total={n}
            current={i === active}
            showImage={visited.has(i) || (warm && i === (active + 1) % n)}
            onImageLoad={i === 0 ? () => setWarm(true) : undefined}
            country={country}
            dubLabel={dubLabel}
            subLabel={subLabel}
            localLang={localLang}
            saveable={saveable}
            where={where}
          />
        ))}
      </div>

      {n > 1 ? (
        <div
          role="tablist"
          aria-label="Choose a featured title"
          className="no-scrollbar -mx-0.5 flex gap-2 overflow-x-auto px-0.5 py-0.5 md:grid md:grid-cols-6 md:overflow-visible"
        >
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={s.name}
              onClick={() => go(i)}
              className={`relative h-[54px] w-[96px] shrink-0 overflow-hidden rounded-[12px] text-left transition duration-200 md:h-[62px] md:w-auto ${i === active ? "ring-2 ring-orange" : "opacity-60 ring-1 ring-white/10 hover:opacity-100"}`}
            >
              <Image
                src={s.thumb}
                alt=""
                fill
                sizes="(max-width: 768px) 96px, 160px"
                className="object-cover"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"
              />
              <span className="absolute right-2 bottom-1.5 left-2 truncate text-[11px] leading-tight font-bold text-white">
                {s.name}
              </span>
              {i === active ? (
                <span
                  aria-hidden="true"
                  key={`${active}-${paused}`}
                  className="absolute bottom-0 left-0 h-[3px] bg-orange"
                  style={
                    motion && !paused
                      ? {
                          animation: `hero-progress ${AUTOPLAY_MS}ms linear both`,
                        }
                      : { width: "100%" }
                  }
                />
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}

type SlideProps = {
  slide: HeroSlide;
  index: number;
  total: number;
  current: boolean;
  showImage: boolean;
  onImageLoad?: () => void;
  country: string;
  dubLabel: string;
  subLabel: string;
  localLang: string;
  saveable: boolean;
  where?: string;
};

function Slide({
  slide: s,
  index,
  total,
  current,
  showImage,
  onImageLoad,
  country,
  dubLabel,
  subLabel,
  localLang,
  saveable,
  where,
}: SlideProps) {
  const list = useWatchlist();
  const saved = list.has(s.id);
  const answerLang = s.best?.audio
    ? dubLabel
    : s.best?.subtitle
      ? subLabel
      : null;
  return (
    <article
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}: ${s.name}`}
      aria-hidden={!current}
      inert={!current}
      className={`absolute inset-0 transition-opacity duration-500 ease-out ${current ? "z-10 opacity-100" : "z-0 opacity-0"}`}
    >
      {showImage ? (
        <Image
          src={s.backdrop}
          alt=""
          fill
          priority={index === 0}
          onLoad={onImageLoad}
          sizes="(max-width: 768px) 100vw, (max-width: 1376px) 50vw, 680px"
          className={`bg-[#17181c] object-cover object-[65%_25%] ${current ? "kenburns" : ""}`}
        />
      ) : null}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,rgb(13_14_17/0)_22%,rgb(13_14_17/0.94)_88%)]"
      />
      <span
        aria-hidden="true"
        className="tnum absolute top-2 right-4 text-[52px] leading-none font-light tracking-[-0.06em] text-white/85 md:top-3 md:right-5 md:text-[64px]"
      >
        {String(index + 1).padStart(2, "0")}
      </span>

      <div className="absolute inset-x-4 bottom-4 flex flex-col gap-2 text-white md:inset-x-[22px] md:bottom-5 md:gap-2.5">
        <div className="flex flex-wrap gap-1.5">
          {s.dub ? (
            <span
              lang={localLang}
              className="rounded-full bg-[#2563eb] px-2.5 py-1 text-[11px] leading-none font-bold"
            >
              {dubLabel}
            </span>
          ) : null}
          {s.sub ? (
            <span
              lang={localLang}
              className="rounded-full bg-[#4b5263] px-2.5 py-1 text-[11px] leading-none font-bold"
            >
              {subLabel.replace(/^\S+\s/, "")}
            </span>
          ) : null}
          {s.free ? (
            <span className="rounded-full bg-[#7c3aed] px-2.5 py-1 text-[11px] leading-none font-bold">
              Free
            </span>
          ) : null}
        </div>
        <p
          className={`line-clamp-2 leading-[0.98] font-extrabold tracking-[-0.04em] ${s.name.length > 22 ? "text-[30px] md:text-[36px]" : "text-[36px] md:text-[46px]"}`}
        >
          <Link href={s.href} className="hover:text-white">
            {s.name}
          </Link>
        </p>
        <p className="tnum flex flex-wrap items-center gap-x-1.5 text-[12px] text-[#c7cad1] md:text-[13px]">
          {s.score ? (
            <span className="inline-flex items-center gap-1 font-semibold text-white">
              <StarIcon className="size-3 text-[#fbbf24]" />
              {s.score.toFixed(1)}
            </span>
          ) : null}
          {s.meta.map((m) => (
            <span
              key={m}
              className="before:mr-1.5 before:content-['·'] first:before:hidden"
            >
              {m}
            </span>
          ))}
        </p>
        {s.best ? (
          <p className="rounded-[12px] bg-white/8 px-3 py-2 text-[13px] leading-snug text-[#e3e5e9] md:text-sm">
            <CheckIcon className="mr-1 inline size-3.5 align-[-2px] text-[#34d399]" />
            {s.best.type === "free" || s.best.type === "ads"
              ? "Free"
              : "Streaming"}{" "}
            on <b className="text-white">{s.best.service}</b> in {where ?? country}
            {answerLang ? (
              <>
                {" "}
                with <span lang={localLang}>{answerLang}</span>
              </>
            ) : (
              <span className="text-[#9aa0ab]">
                {" "}
                · language not confirmed by the service
              </span>
            )}
          </p>
        ) : null}
        <div className="flex items-center gap-2">
          {s.best ? (
            <OutboundLink
              href={s.best.url}
              service={s.best.service}
              title={s.name}
              country={country}
              offerType={s.best.type}
              className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-[12px] bg-orange px-[18px] text-sm font-extrabold whitespace-nowrap text-[#111317] transition-colors hover:bg-orange-hover hover:text-[#111317] md:flex-none"
            >
              Watch on {s.best.service}
              <ArrowUpRightIcon className="size-4" />
            </OutboundLink>
          ) : null}
          <Link
            href={s.href}
            className="inline-flex h-11 items-center rounded-[12px] bg-white/12 px-3.5 text-sm font-bold whitespace-nowrap text-white transition-colors hover:bg-white/20 hover:text-white"
          >
            <span className="sm:hidden">Details</span>
            <span className="max-sm:hidden">Where to watch</span>
          </Link>
          {saveable ? (
            <button
              type="button"
              aria-pressed={saved}
              aria-label={
                saved
                  ? `Remove ${s.name} from my list`
                  : `Add ${s.name} to my list`
              }
              onClick={() => {
                if (saved) list.remove(s.id);
                else {
                  list.add({
                    id: s.id,
                    type: s.type,
                    slug: s.slug,
                    name: s.name,
                    posterPath: s.posterPath,
                    year: s.year,
                  });
                  track("list_add", { title: s.name });
                }
              }}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-[12px] bg-white/12 text-sm font-bold text-white transition-colors hover:bg-white/20 max-sm:w-11 sm:px-3.5"
            >
              {saved ? (
                <CheckIcon className="size-4" />
              ) : (
                <BookmarkIcon className="size-4" />
              )}
              <span className="max-sm:sr-only">
                {saved ? "In my list" : "My list"}
              </span>
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
