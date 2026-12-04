"use client";

import { useLocalStore } from "./local-store";
import { isRecord, isStringArray } from "./json-storage";

/** Onboarding answers (PRD 7.4): audio preference + my services. */
export type Prefs = {
  onboarded: boolean;
  /** "dub" = edition-language audio, "sub" = edition-language subtitles, "original" */
  audio: "dub" | "sub" | "original";
  services: string[];
};

const KEY = "sofo:prefs:v1";
export const DEFAULT_PREFS: Prefs = { onboarded: false, audio: "dub", services: [] };

export function isPrefs(value: unknown): value is Prefs {
  return isRecord(value) && typeof value.onboarded === "boolean" &&
    (value.audio === "dub" || value.audio === "sub" || value.audio === "original") && isStringArray(value.services);
}

export function usePrefs() {
  return useLocalStore<Prefs>(KEY, DEFAULT_PREFS, isPrefs);
}
