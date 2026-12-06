"use client";

import Image from "next/image";
import { useState } from "react";
import { PlayIcon } from "@/components/icons";
import { track } from "@/lib/client/analytics";
import { imageUrl } from "@/lib/images";

type Props = { identifier: string; title: string; backdropPath: string | null; posterPath: string | null };

/**
 * Public-domain film from the Internet Archive: click-to-load facade → archive.org embed iframe.
 * Nothing loads from archive.org until the viewer asks (privacy + page speed). No autoplay.
 */
export function ArchivePlayer({ identifier, title, backdropPath, posterPath }: Props) {
  const [playing, setPlaying] = useState(false);
  const art = imageUrl(backdropPath, "w1280") ?? imageUrl(posterPath, "w780");

  if (playing) {
    return (
      <div className="relative aspect-video overflow-hidden rounded-[20px] bg-black">
        <iframe
          src={`https://archive.org/embed/${encodeURIComponent(identifier)}`}
          title={`${title} — Internet Archive player`}
          className="absolute inset-0 size-full"
          allow="fullscreen; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        setPlaying(true);
        track("pd_play", { title, source: "internet_archive" });
      }}
      className="group relative isolate block aspect-video w-full overflow-hidden rounded-[20px] bg-[#16171b] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange"
    >
      {art ? <Image src={art} alt="" fill sizes="(max-width: 1024px) 100vw, 860px" className="-z-10 object-cover opacity-60 transition-opacity group-hover:opacity-75" /> : null}
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="inline-flex size-16 items-center justify-center rounded-full bg-orange text-[#111317] shadow-lg transition-transform group-hover:scale-105 md:size-20">
          <PlayIcon className="size-7 translate-x-0.5 md:size-8" />
        </span>
      </span>
      <span className="absolute right-4 bottom-4 left-4 flex flex-wrap items-end justify-between gap-2 text-white">
        <span className="text-[15px] font-bold md:text-lg">{`Play “${title}” free`}</span>
        <span className="rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium ring-1 ring-white/20 ring-inset">from the Internet Archive</span>
      </span>
    </button>
  );
}
