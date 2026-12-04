"use client";

import { useCallback, useSyncExternalStore } from "react";
import { createJsonStorage, type Validator } from "./json-storage";

const listeners = new Set<() => void>();
const storage = createJsonStorage(() => window.localStorage);

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = () => cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** JSON value shared across components and tabs. Invalid/blocked storage falls back safely. */
export function useLocalStore<T>(key: string, fallback: T, validate?: Validator<T>): [T, (next: T | ((prev: T) => T)) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => storage.read(key, fallback, validate),
    () => fallback,
  );
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      storage.write(key, fallback, next, validate);
      listeners.forEach((l) => l());
    },
    [key, fallback, validate],
  );
  return [value, set];
}
