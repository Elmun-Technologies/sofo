import { ArrowUpRightIcon } from "@/components/icons";
import { OutboundLink } from "@/components/outbound-link";
import { ServiceLogo } from "@/components/ui/service-logo";
import { formatPrice } from "@/lib/format";
import { langName } from "@/lib/lang";
import type { OfferView } from "@/lib/queries/title";
import { offerTypeLabel, offerVerb } from "@/lib/services";

/**
 * One legal option (v3 card inside the dark "Where to watch" box): service, offer type, price,
 * edition-language audio/subtitle status and the outbound deeplink. The cheapest way is highlighted.
 */
export function OfferRow({ offer, lang, titleName, country, primary }: { offer: OfferView; lang: string; titleName: string; country: string; primary?: boolean }) {
  const price = formatPrice(offer.price, offer.currency);
  const audio = offer.audio[lang];
  const sub = offer.subtitle[lang];
  const name = langName(lang);
  const paid = offer.type === "rent" || offer.type === "buy";
  const note = [paid ? price : null, offer.quality === "uhd" ? "4K" : offer.quality === "hd" ? "HD" : null].filter(Boolean).join(" · ");

  return (
    <li
      className={`flex items-center gap-3 rounded-[16px] p-3 ring-1 ring-inset ${primary ? "bg-[rgb(255_90_31/0.12)] ring-[rgb(255_122_71/0.55)]" : "bg-[#17181c] ring-[#25262c]"}`}
    >
      <ServiceLogo {...offer.service} size={40} decorative />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="truncate text-[15px] font-extrabold">{offer.service.name}</span>
          <span className={`rounded-[6px] px-[7px] py-0.5 text-[11px] font-extrabold text-[#0d0e11] ${primary ? "bg-[#ff7a47]" : "bg-[#c7cad1]"}`}>{offerTypeLabel(offer.type)}</span>
          {primary ? <span className="text-[11px] font-bold text-[#ff9a70]">Cheapest</span> : null}
        </div>
        {note ? <div className="tnum mt-0.5 text-xs text-[#9aa0ab]">{note}</div> : null}
        <div className="mt-1 text-xs text-[#c7cad1]">
          {audio === "confirmed_yes" ? (
            <span className="font-semibold text-[#7aa7ff]">{name} audio ✓</span>
          ) : (
            <span className="text-[#9aa0ab]">{name} audio not confirmed</span>
          )}
          {sub === "confirmed_yes" ? <span> · {name} subtitles ✓</span> : null}
        </div>
      </div>
      <OutboundLink
        href={offer.url}
        service={offer.service.slug}
        title={titleName}
        country={country}
        lang={audio === "confirmed_yes" ? lang : undefined}
        offerType={offer.type}
        className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-[12px] px-3.5 text-[13px] font-extrabold transition-colors ${
          primary ? "bg-orange text-[#111317] hover:bg-[#ff7a47] hover:text-[#111317]" : "bg-white/10 text-white ring-1 ring-white/20 ring-inset hover:bg-white/15 hover:text-white"
        }`}
      >
        {offerVerb(offer.type)}
        <ArrowUpRightIcon className="size-3.5" />
        <span className="sr-only">
          {" "}
          {titleName} on {offer.service.name}
        </span>
      </OutboundLink>
    </li>
  );
}
