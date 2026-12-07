/**
 * Everything the user chooses lives on the device (AsyncStorage): edition, services, audio lens, saved titles,
 * seen alerts. Nothing is sent to Sofo except the public filters a request needs (edition, services, ids).
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { clearCache } from "@/lib/cache";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type EditionCode = "tr" | "us";

export type Prefs = {
  onboarded: boolean;
  edition: EditionCode;
  services: string[];
  /** Global audio lens: rows put titles with the edition’s dub first. */
  lens: boolean;
  /** Saved title ids, newest first. */
  saved: number[];
  alerts: boolean;
  /** ISO time the Alerts inbox was last opened (unread dot). */
  alertsSeenAt: string | null;
  /** Phone notifications for alerts (the OS permission is asked when this is turned on). */
  notify: boolean;
};

const DEFAULTS: Prefs = { onboarded: false, edition: "tr", services: [], lens: true, saved: [], alerts: true, alertsSeenAt: null, notify: false };
const KEY = "sofo.prefs.v1";
const MAX_SAVED = 100;

export const EDITIONS: Record<EditionCode, { name: string; inName: string; flag: string; lensLabel: string; lensShort: string; services: { slug: string; name: string }[] }> = {
  tr: {
    name: "Türkiye",
    inName: "Türkiye",
    flag: "🇹🇷",
    lensLabel: "Türkçe dublaj",
    lensShort: "TR DUB",
    services: [
      { slug: "netflix", name: "Netflix" },
      { slug: "prime-video", name: "Prime Video" },
      { slug: "disney-plus", name: "Disney+" },
      { slug: "hbo-max", name: "HBO Max" },
      { slug: "crunchyroll", name: "Crunchyroll" },
    ],
  },
  us: {
    name: "United States",
    inName: "the United States",
    flag: "🇺🇸",
    lensLabel: "Spanish audio",
    lensShort: "ES AUDIO",
    services: [
      { slug: "netflix", name: "Netflix" },
      { slug: "prime-video", name: "Prime Video" },
      { slug: "disney-plus", name: "Disney+" },
      { slug: "hbo-max", name: "HBO Max" },
      { slug: "hulu", name: "Hulu" },
      { slug: "peacock", name: "Peacock" },
      { slug: "paramount-plus", name: "Paramount+" },
      { slug: "apple-tv", name: "Apple TV" },
      { slug: "tubi", name: "Tubi" },
      { slug: "pluto-tv", name: "Pluto TV" },
    ],
  },
};

/** Validate whatever is stored: a bad or old value falls back to the default, never crashes the app. */
export const PREFS_KEY = KEY;

export function parsePrefs(raw: string | null): Prefs {
  if (!raw) return DEFAULTS;
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return DEFAULTS;
  }
  if (!v || typeof v !== "object") return DEFAULTS;
  const o = v as Record<string, unknown>;
  const strs = (x: unknown) => (Array.isArray(x) ? x.filter((s): s is string => typeof s === "string" && /^[a-z0-9-]{1,40}$/.test(s)).slice(0, 20) : []);
  const ids = (x: unknown) => (Array.isArray(x) ? [...new Set(x.filter((n): n is number => Number.isInteger(n) && n > 0 && n < 2 ** 31))].slice(0, MAX_SAVED) : []);
  return {
    onboarded: o.onboarded === true,
    edition: o.edition === "us" ? "us" : "tr",
    services: strs(o.services),
    lens: o.lens !== false,
    saved: ids(o.saved),
    alerts: o.alerts !== false,
    alertsSeenAt: typeof o.alertsSeenAt === "string" && !Number.isNaN(Date.parse(o.alertsSeenAt)) ? o.alertsSeenAt : null,
    notify: o.notify === true,
  };
}

type Ctx = {
  prefs: Prefs;
  ready: boolean;
  set: (patch: Partial<Prefs>) => void;
  toggleSaved: (id: number) => void;
  isSaved: (id: number) => boolean;
  reset: () => void;
};

const PrefsContext = createContext<Ctx | null>(null);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => setPrefs(parsePrefs(raw)))
      .catch(() => setPrefs(DEFAULTS))
      .finally(() => setReady(true));
  }, []);

  // Functional updates: callers holding an old `set` (focus effects, timers) never overwrite newer choices.
  const update = useCallback((fn: (p: Prefs) => Prefs) => {
    setPrefs((prev) => {
      const next = fn(prev);
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {
        /* storage full or blocked: keep the in-memory value for this session */
      });
      return next;
    });
  }, []);

  const set = useCallback((patch: Partial<Prefs>) => update((p) => ({ ...p, ...patch })), [update]);
  const toggleSaved = useCallback(
    (id: number) => update((p) => ({ ...p, saved: p.saved.includes(id) ? p.saved.filter((x) => x !== id) : [id, ...p.saved].slice(0, MAX_SAVED) })),
    [update],
  );
  const reset = useCallback(() => {
    void clearCache();
    update(() => DEFAULTS);
  }, [update]);

  const value = useMemo<Ctx>(() => ({ prefs, ready, set, toggleSaved, isSaved: (id) => prefs.saved.includes(id), reset }), [prefs, ready, set, toggleSaved, reset]);
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs(): Ctx {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs outside PrefsProvider");
  return ctx;
}
