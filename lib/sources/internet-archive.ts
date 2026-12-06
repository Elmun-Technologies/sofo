/** Internet Archive item metadata (archive.org/metadata/{id}) — playability check for public-domain copies. */
import { parseIaMetadata, type IaItem } from "../pd/us-rule";
import { siteUrl } from "../site";
import { fetchJson } from "./http";

export async function fetchIaItem(identifier: string): Promise<IaItem> {
  const json = await fetchJson<unknown>(`https://archive.org/metadata/${encodeURIComponent(identifier)}`, {
    headers: { "User-Agent": `SofoBot/1.0 (+${siteUrl().origin})` },
    minIntervalMs: 400,
  });
  return parseIaMetadata(identifier, json);
}

export const iaDetailsUrl = (identifier: string) => `https://archive.org/details/${encodeURIComponent(identifier)}`;
export const iaEmbedUrl = (identifier: string) => `https://archive.org/embed/${encodeURIComponent(identifier)}`;
