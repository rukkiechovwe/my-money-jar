import { neon } from '@neondatabase/serverless';
import { drizzle, type NeonHttpDatabase } from 'drizzle-orm/neon-http';
import * as schema from './schema';

/*
 * Drizzle over Neon's HTTP driver, using the pooled connection string in DATABASE_URL.
 *
 * The connection is created on first use rather than at import time, so `next build`
 * and the mock-only mode keep working without a database configured.
 *
 * Neon's HTTP driver does not support interactive transactions. Use `db.batch([...])`
 * for writes that must succeed or fail together: Neon runs a batch as one transaction.
 */

export type Database = NeonHttpDatabase<typeof schema>;

let instance: Database | undefined;

export function getDb(): Database {
  if (!instance) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.');
    }
    // Neon's HTTP driver sends each query with fetch(). Next.js patches fetch and can
    // cache responses across requests, which would return stale rows (for example a
    // session that was already signed out). `no-store` makes every query hit Postgres.
    instance = drizzle(neon(url, { fetchOptions: { cache: 'no-store' } }), { schema });
  }
  return instance;
}

/**
 * Tests only: use another Drizzle Postgres database (for example an in-memory PGlite)
 * instead of Neon. Has no effect once the app has connected.
 */
export function setDbForTesting(db: unknown) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('setDbForTesting cannot be used in production');
  }
  instance = db as Database;
}

export { schema };
