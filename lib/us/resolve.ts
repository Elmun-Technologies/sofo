/**
 * Edition lookup that also knows the US pages' edition (US_EDITION is not in EDITIONS: it has no `[lang]`
 * routes). Used where a request or cache key carries only the edition code.
 */
import { getEdition, type Edition } from "../editions";
import { US_EDITION } from "./edition";

export function resolveEdition(code: string): Edition | undefined {
  return getEdition(code) ?? (code === US_EDITION.code ? US_EDITION : undefined);
}
