/**
 * In-memory counters for rejected unauthenticated requests (bad origin, throttled, invalid input,
 * failed auth). Deliberately NOT persisted: hostile floods must never turn into database writes,
 * and IPs are not stored (KVKK). Counts are per process/isolate and reset on restart/redeploy —
 * read them as "since instance start" on single-instance self-hosts; multi-replica deployments see
 * one replica's share (see docs/ingress-rate-limit.md for durable ingress-level limits).
 *
 * State lives on globalThis because Next compiles each entrypoint (pages, server actions, route
 * handlers) into its own bundle with its own module registry — a plain module-level variable would
 * give the admin page a different copy than the guards that record into it (the same pattern as
 * lib/db.ts's __sofoSqliteDb).
 */
export type RejectKind = "origin" | "rate_limit" | "input" | "auth";

export const REJECT_KINDS: readonly RejectKind[] = ["origin", "rate_limit", "input", "auth"];

type State = { counts: Record<RejectKind, number>; since: Date };

const g = globalThis as { __sofoRejectStats?: State };

function state(): State {
  return (g.__sofoRejectStats ??= { counts: { origin: 0, rate_limit: 0, input: 0, auth: 0 }, since: new Date() });
}

export function recordRejection(kind: RejectKind): void {
  state().counts[kind] += 1;
}

export type RejectStats = { since: Date; counts: Readonly<Record<RejectKind, number>>; total: number };

export function getRejectStats(): RejectStats {
  const { counts, since } = state();
  return { since: new Date(since), counts: { ...counts }, total: REJECT_KINDS.reduce((sum, kind) => sum + counts[kind], 0) };
}

/** Test-only: zero every counter and restart the window (Vitest isolates module registries per file). */
export function resetRejectStatsForTests(): void {
  g.__sofoRejectStats = { counts: { origin: 0, rate_limit: 0, input: 0, auth: 0 }, since: new Date() };
}
