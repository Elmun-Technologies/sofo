"use client";

import { useLocalStore } from "./local-store";
import { isRecord, isStringArray } from "./json-storage";

/** My list without login (PRD 7.4) — stored in localStorage. */
export type SavedTitle = {
  id: number;
  type: "movie" | "tv";
  slug: string;
  name: string;
  posterPath: string | null;
  year: number | null;
  addedAt: string;
  watched?: boolean;
  /** Alert kinds the user follows for this title */
  alerts?: string[];
};

const KEY = "sofo:watchlist:v1";
const EMPTY: SavedTitle[] = [];

export function isSavedTitles(value: unknown): value is SavedTitle[] {
  return Array.isArray(value) && value.every((item: unknown) =>
    isRecord(item) && Number.isSafeInteger(item.id) && Number(item.id) > 0 &&
    (item.type === "movie" || item.type === "tv") && typeof item.slug === "string" &&
    typeof item.name === "string" && typeof item.addedAt === "string" &&
    (item.posterPath === null || typeof item.posterPath === "string") &&
    (item.year === null || Number.isInteger(item.year)) &&
    (item.watched === undefined || typeof item.watched === "boolean") &&
    (item.alerts === undefined || isStringArray(item.alerts)),
  );
}

export function useWatchlist() {
  const [items, setItems] = useLocalStore<SavedTitle[]>(KEY, EMPTY, isSavedTitles);
  return {
    items,
    has: (id: number) => items.some((i) => i.id === id),
    get: (id: number) => items.find((i) => i.id === id),
    add: (t: Omit<SavedTitle, "addedAt">) => setItems((prev) => (prev.some((i) => i.id === t.id) ? prev : [{ ...t, addedAt: new Date().toISOString() }, ...prev])),
    remove: (id: number) => setItems((prev) => prev.filter((i) => i.id !== id)),
    update: (id: number, patch: Partial<SavedTitle>) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i))),
  };
}
