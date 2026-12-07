import { useCallback, useEffect, useEffectEvent, useState } from "react";
import { ApiError } from "@/api/client";
import { readCache, writeCache } from "@/lib/cache";

export type Load<T> = {
  data: T | null;
  error: ApiError | null;
  loading: boolean;
  /** Set when the request failed and `data` is the copy saved on the phone at this time (offline fallback). */
  savedAt: string | null;
  reload: () => void;
};

type Res<T> = { id: string | null; data: T | null; error: ApiError | null; savedAt: string | null };

/**
 * Fetch whenever `key` changes (null = don’t fetch); keeps the last good data while the next one loads.
 * Every good response is saved on the phone under `key`; while the request runs the saved copy is shown,
 * and if it fails the saved copy stays with `savedAt` so the screen can say how old it is.
 */
export function useApi<T>(key: string | null, fn: () => Promise<T>): Load<T> {
  const [tick, setTick] = useState(0);
  const [res, setRes] = useState<Res<T>>({ id: null, data: null, error: null, savedAt: null });
  const run = useEffectEvent(fn);
  const id = key === null ? null : `${key}#${tick}`;

  useEffect(() => {
    if (id === null || key === null) return;
    let live = true;
    let settled = false;
    let saved: { savedAt: string; data: T } | null = null;
    readCache<T>(key).then((c) => {
      saved = c;
      // Show the saved copy only while nothing newer is on screen.
      if (live && !settled && c) setRes((r) => (r.data === null ? { id, data: c.data, error: null, savedAt: null } : r));
    });
    run().then(
      (data) => {
        settled = true;
        if (!live) return;
        setRes({ id, data, error: null, savedAt: null });
        void writeCache(key, data);
      },
      async (e: unknown) => {
        settled = true;
        const err = e instanceof ApiError ? e : new ApiError(0, "offline");
        // Offline: fall back to the copy on the phone (a 404 or a bad request is an answer, not a fallback).
        const c = err.status === 0 ? (saved ?? (await readCache<T>(key))) : null;
        if (!live) return;
        setRes((r) => (c ? { id, data: c.data, error: err, savedAt: c.savedAt } : { id, data: r.data, error: err, savedAt: null }));
      },
    );
    return () => {
      live = false;
    };
  }, [id, key]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const current = res.id === id;
  return { data: res.data, error: current ? res.error : null, loading: id !== null && !current, savedAt: current ? res.savedAt : null, reload };
}
