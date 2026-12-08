import { config } from 'dotenv';
import { defineConfig } from 'drizzle-kit';

// drizzle-kit runs outside Next.js, so load env files ourselves, in Next.js order:
// .env.local first (where `neon env pull` / `neon deploy` write), then .env.
// dotenv never overrides a value that is already set.
config({ path: ['.env.local', '.env'], quiet: true });

// Neon recommends the direct (unpooled) connection for migrations.
// Fall back to the pooled DATABASE_URL when no direct URL is set.
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

export default defineConfig({
  schema: './src/server/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: { url: url ?? '' },
  strict: true,
  verbose: true,
});
