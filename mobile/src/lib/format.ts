/** Dates the way the canvas shows them: "Checked 7 Dec, 06:40", "Leaves 31 Dec", "2 h ago". */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function shortDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function checkedLabel(iso: string | null, now = new Date()): string {
  if (!iso) return "Not checked yet";
  const d = new Date(iso);
  const sameDay = d.toDateString() === now.toDateString();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return sameDay ? `Checked today ${hh}:${mm}` : `Checked ${shortDate(iso)}`;
}

export function ago(iso: string, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} min ago`;
  if (s < 86_400) return `${Math.round(s / 3600)} h ago`;
  const days = Math.round(s / 86_400);
  return days === 1 ? "yesterday" : days < 7 ? `${days} days ago` : shortDate(iso);
}

export function daysUntil(iso: string, now = Date.now()): number {
  return Math.ceil((Date.parse(iso) - now) / 86_400_000);
}

export function runtime(min: number | null): string | null {
  if (!min) return null;
  const h = Math.floor(min / 60);
  return h ? `${h} h ${min % 60} min` : `${min} min`;
}

const OFFER: Record<string, string> = { subscription: "Subscription", free: "Free", ads: "Free with ads", rent: "Rent", buy: "Buy" };
export const offerLabel = (t: string) => OFFER[t] ?? t;

export function price(p: number | null, currency: string | null): string | null {
  if (p === null) return null;
  const sym = currency === "TRY" ? "₺" : currency === "USD" ? "$" : currency ? `${currency} ` : "";
  return `${sym}${p.toFixed(2)}`;
}

const LANGS: Record<string, string> = { tr: "Turkish", en: "English", es: "Spanish", de: "German", fr: "French", ru: "Russian", ar: "Arabic", ja: "Japanese", ko: "Korean", pt: "Portuguese", it: "Italian", hi: "Hindi" };
export const langName = (code: string) => LANGS[code] ?? code.toUpperCase();

/** Change kinds in plain words, for the live strip and the inbox. */
export function changeWords(kind: string, service: string, lensLabel: string): string {
  switch (kind) {
    case "added":
      return `New on ${service}`;
    case "audio_added":
      return `${lensLabel} added on ${service}`;
    case "subtitle_added":
      return `Subtitles added on ${service}`;
    case "leaving_announced":
      return `Leaving ${service}`;
    case "removed":
      return `Left ${service}`;
    case "price_change":
      return `Price changed on ${service}`;
    case "quality_change":
      return `Quality changed on ${service}`;
    case "audio_removed":
      return `${lensLabel} no longer listed on ${service}`;
    case "subtitle_removed":
      return `Subtitles no longer listed on ${service}`;
    default:
      return service;
  }
}

/** Host printed on the share card. */
export function shareHost(webUrl: string): string {
  try {
    const host = new URL(webUrl).host.replace(/^www\./, "");
    // A long technical host (preview deployments) would wrap on the card; the brand is enough then.
    return host.length > 24 ? "sofo" : host;
  } catch {
    return "sofo";
  }
}
