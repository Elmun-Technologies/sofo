import { useCallback, useEffect, useEffectEvent, useState } from "react";
import { ApiError } from "@/api/client";

export type Load<T> = { data: T | null; error: ApiError | null; loading: boolean; reload: () => void };

/** Fetch whenever `key` changes (null = don’t fetch); keeps the last good data while the next one loads. */
export function useApi<T>(key: string | null, fn: () => Promise<T>): Load<T> {
  const [tick, setTick] = useState(0);
  const [res, setRes] = useState<{ id: string | null; data: T | null; error: ApiError | null }>({ id: null, data: null, error: null });
  const run = useEffectEvent(fn);
  const id = key === null ? null : `${key}#${tick}`;

  useEffect(() => {
    if (id === null) return;
    let live = true;
    run().then(
      (data) => live && setRes({ id, data, error: null }),
      (e: unknown) => live && setRes((r) => ({ id, data: r.data, error: e instanceof ApiError ? e : new ApiError(0, "offline") })),
    );
    return () => {
      live = false;
    };
  }, [id]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data: res.data, error: res.id === id ? res.error : null, loading: id !== null && res.id !== id, reload };
}
