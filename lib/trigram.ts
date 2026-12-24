/** pg_trgm-style name matching (pure). Used by lib/search.ts; folding happens there. */

/** pg_trgm trigrams: each word padded as "  word " and cut into 3-grams. */
export function trigrams(text: string): Set<string> {
  const out = new Set<string>();
  for (const w of text.split(/[^\p{L}\p{N}]+/u)) {
    if (!w) continue;
    const padded = `  ${w} `;
    for (let i = 0; i + 3 <= padded.length; i++) out.add(padded.slice(i, i + 3));
  }
  return out;
}

function overlap(a: Set<string>, b: Set<string>): number {
  let n = 0;
  for (const t of a) if (b.has(t)) n++;
  return n;
}

/** pg_trgm similarity(): shared trigrams / all trigrams. */
export function similarity(a: string, b: string): number {
  const A = trigrams(a);
  const B = trigrams(b);
  if (A.size === 0 || B.size === 0) return 0;
  const common = overlap(A, B);
  return common / (A.size + B.size - common);
}

/** pg_trgm word_similarity() approximation: best similarity of `q` against any run of words in `text`. */
export function wordSimilarity(q: string, text: string): number {
  const Q = trigrams(q);
  if (Q.size === 0) return 0;
  const words = text.split(" ").filter(Boolean);
  const span = Math.max(1, q.split(" ").filter(Boolean).length + 1);
  let best = 0;
  for (let i = 0; i < words.length; i++) {
    for (let j = i + 1; j <= Math.min(words.length, i + span); j++) {
      const E = trigrams(words.slice(i, j).join(" "));
      const common = overlap(Q, E);
      best = Math.max(best, common / (Q.size + E.size - common));
      if (best === 1) return 1;
    }
  }
  return best;
}

/**
 * Relevance: exact (3) > prefix (2) > word prefix (1.5) > contains (1), then trigram
 * word_similarity + ½·similarity. Returns 0 when the name is not a candidate at all.
 */
export function scoreName(q: string, name: string, fuzzy = true): number {
  const ws = wordSimilarity(q, name);
  const sim = similarity(q, name);
  const tier = name === q ? 3 : name.startsWith(q) ? 2 : name.includes(` ${q}`) ? 1.5 : name.includes(q) ? 1 : 0;
  const candidate = tier > 0 || ws >= 0.6 || (fuzzy && sim >= 0.3);
  return candidate ? tier + ws + 0.5 * sim : 0;
}

/**
 * Trigram → names, so a query only scores names that can match. `candidates` never drops a name that
 * scoreName (or the 0.3 "did you mean" threshold) would accept: both need at least 30% of the query's trigrams.
 */
export class NameIndex {
  private readonly postings = new Map<string, number[]>();
  constructor(private readonly names: readonly string[]) {
    names.forEach((name, i) => {
      for (const t of trigrams(name)) {
        const list = this.postings.get(t);
        if (list) list.push(i);
        else this.postings.set(t, [i]);
      }
    });
  }

  /** Positions of names that may match `q`, ascending. */
  candidates(q: string): number[] {
    const Q = trigrams(q);
    const shared = new Uint16Array(this.names.length);
    for (const t of Q) for (const i of this.postings.get(t) ?? []) shared[i]!++;
    const need = 0.3 * Q.size - 1e-9;
    // One or two typed letters match word starts only ("a" is inside almost every name).
    const inside = !/^[a-z0-9]{0,2}$/.test(q);
    const out: number[] = [];
    for (let i = 0; i < this.names.length; i++) {
      if ((shared[i]! > 0 && shared[i]! >= need) || (inside && this.names[i]!.includes(q))) out.push(i);
    }
    return out;
  }

  /** Position → score for every matching name. */
  score(q: string, fuzzy = true): Map<number, number> {
    const out = new Map<number, number>();
    for (const i of this.candidates(q)) {
      const score = scoreName(q, this.names[i]!, fuzzy);
      if (score > 0) out.set(i, score);
    }
    return out;
  }
}
