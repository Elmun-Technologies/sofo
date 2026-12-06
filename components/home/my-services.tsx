"use client";

import Link from "next/link";
import { CheckIcon } from "@/components/icons";
import { ServiceLogo } from "@/components/ui/service-logo";
import { usePrefs } from "@/lib/client/prefs";

type Service = { slug: string; name: string; logoPath: string | null };

/** "Which services do you have?" — saves to prefs on this device; the CTA opens the catalogue filtered to them. */
export function MyServices({ services, href }: { services: Service[]; href?: string }) {
  const [prefs, setPrefs] = usePrefs();
  const toggle = (slug: string) =>
    setPrefs((p) => ({ ...p, services: p.services.includes(slug) ? p.services.filter((s) => s !== slug) : [...p.services, slug] }));
  // One catalogue filter takes a single service; with several picked, the first one leads.
  const target = href ? `${href}?${new URLSearchParams({ ...(prefs.services[0] ? { service: prefs.services[0] } : {}), audio: "dub" })}` : null;
  return (
    <section aria-labelledby="my-services-h" className="bento grid gap-4 p-4 md:p-[26px] lg:grid-cols-12 lg:items-center lg:gap-5">
      <div className="lg:col-span-4">
        <p lang="en" className="overline !font-extrabold text-accent-text">
          Personalise
        </p>
        <h2 id="my-services-h" className="text-split mt-1.5 text-[26px] leading-[1.05] md:text-[34px]">
          Which services <b>do you have?</b>
        </h2>
        <p className="mt-2 text-sm text-text-2" aria-live="polite">
          {prefs.services.length ? "Saved — we'll highlight what's on your services." : "Tap yours — we'll show what you can watch right now. Saved on this device only."}
        </p>
      </div>
      <ul className={`grid grid-cols-3 gap-2 sm:grid-cols-5 md:gap-2.5 ${href ? "lg:col-span-6" : "lg:col-span-8"}`}>
        {services.map((s) => {
          const on = prefs.services.includes(s.slug);
          return (
            <li key={s.slug}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => toggle(s.slug)}
                className={`relative flex h-[92px] w-full flex-col items-center justify-center gap-2 rounded-[18px] px-1 text-[12px] leading-tight font-bold transition duration-150 ease-out active:scale-95 md:h-[104px] md:rounded-[20px] md:text-[13px] ${
                  on ? "bg-[#fff1eb] text-text ring-2 ring-orange ring-inset" : "bg-[#f1f2f4] text-text ring-1 ring-[#e3e5e9] ring-inset hover:bg-[#e9ebef]"
                }`}
              >
                <ServiceLogo {...s} size={40} decorative />
                <span className="max-w-full truncate">{s.name}</span>
                {on ? (
                  <span className="absolute top-2 right-2 flex size-5 items-center justify-center rounded-full bg-[#111317] text-white">
                    <CheckIcon className="size-3 stroke-[3.5]" />
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
      {target ? (
        <Link
          href={target}
          className="flex h-[56px] items-center justify-center rounded-[18px] bg-orange px-3 text-center text-[15px] leading-tight font-extrabold text-[#111317] transition-colors hover:bg-orange-hover hover:text-[#111317] md:h-[104px] md:rounded-[20px] lg:col-span-2"
        >
          Show what I can watch →
        </Link>
      ) : null}
    </section>
  );
}
