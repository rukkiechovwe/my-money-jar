import { sql, type AnyColumn } from 'drizzle-orm';
import type { Database } from '../db';
import { HttpError } from '../http';

/** Postgres error code from a driver error (Drizzle wraps the original as `cause`). */
export function pgErrorCode(error: unknown): string | undefined {
  const e = error as { code?: unknown; cause?: { code?: unknown } };
  const code = e?.code ?? e?.cause?.code;
  return typeof code === 'string' ? code : undefined;
}

export const PG_UNIQUE_VIOLATION = '23505';
export const PG_FOREIGN_KEY_VIOLATION = '23503';
/** Raised by Postgres 18+ when an ON DELETE RESTRICT foreign key blocks a delete. */
export const PG_RESTRICT_VIOLATION = '23001';
export const PG_CHECK_VIOLATION = '23514';

/**
 * Runs several writes so they succeed or fail together.
 * Neon's HTTP driver runs `db.batch` as one transaction. Test databases without
 * `batch` run the queries in order instead.
 */
export async function runTogether(db: Database, queries: readonly unknown[]): Promise<void> {
  const maybeBatch = (db as unknown as { batch?: (q: readonly unknown[]) => Promise<unknown> }).batch;
  if (typeof maybeBatch === 'function') {
    await maybeBatch.call(db, queries);
    return;
  }
  for (const query of queries) await query;
}

/** Maps a check-constraint failure to a 400 instead of a 500. */
export function rethrowConstraint(error: unknown, message: string): never {
  if (pgErrorCode(error) === PG_CHECK_VIOLATION) throw new HttpError(400, message);
  throw error;
}

/** Filters for income and expense lists, totals and the chart. */
export interface EntryFilter {
  /** YYYY-MM: only entries dated in this month. */
  month?: string;
  /** YYYY-MM-DD, with `to`: only entries dated from `from` to `to`, both included. */
  from?: string;
  to?: string;
  /** A budget id, or "none" for entries that are not in any budget. */
  budgetId?: string;
  /** Expenses only. */
  categoryId?: string;
}

/** The budget an entry is linked to, as it appears in responses. */
export const budgetLinkView = (b: { id: string; name: string } | null) =>
  b ? { id: b.id, uid: b.id, name: b.name } : null;

/** Sum of a money column; Postgres returns bigint sums as strings, so pass it through toNaira. */
export const sqlSum = (column: AnyColumn) => sql<string>`coalesce(sum(${column}), 0)`;
