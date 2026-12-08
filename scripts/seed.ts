/*
 * Seeds a demo account with sample budgets, income and expenses.
 *
 *   npm run db:seed            create the demo account (skips if it already exists)
 *   npm run db:seed -- --reset delete the demo account and create it again
 *
 * Reads DATABASE_URL, BETTER_AUTH_SECRET, SEED_DEMO_EMAIL and SEED_DEMO_PASSWORD
 * from .env.local or .env. The password is never printed.
 */
import { config } from 'dotenv';
import { z } from 'zod';

// Same order as Next.js: .env.local (written by the Neon CLI) first, then .env.
config({ path: ['.env.local', '.env'], quiet: true });

const env = z
  .object({
    SEED_DEMO_EMAIL: z.email('SEED_DEMO_EMAIL must be an email address').default('demo@example.com'),
    SEED_DEMO_PASSWORD: z
      .string({ error: 'Set SEED_DEMO_PASSWORD in .env (at least 8 characters)' })
      .min(8, 'SEED_DEMO_PASSWORD must be at least 8 characters'),
    SEED_DEMO_NAME: z.string().trim().min(1).max(100).default('Demo User'),
  })
  .safeParse({
    SEED_DEMO_EMAIL: process.env.SEED_DEMO_EMAIL || undefined,
    SEED_DEMO_PASSWORD: process.env.SEED_DEMO_PASSWORD || undefined,
    SEED_DEMO_NAME: process.env.SEED_DEMO_NAME || undefined,
  });

async function main() {
  if (!env.success) {
    console.error(`Cannot seed: ${env.error.issues.map((i) => i.message).join('; ')}`);
    process.exit(1);
  }
  const reset = process.argv.includes('--reset');

  // Imported after .env is loaded, because these read process.env on first use.
  const { seedDemo } = await import('../src/server/seed/seed-demo');

  const result = await seedDemo({
    email: env.data.SEED_DEMO_EMAIL,
    password: env.data.SEED_DEMO_PASSWORD,
    name: env.data.SEED_DEMO_NAME,
    reset,
  });

  if (result.status === 'exists') {
    console.log(
      `Demo account ${result.email} already exists. Nothing changed.\n` +
        'Run "npm run db:seed -- --reset" to delete it and create it again.',
    );
    return;
  }
  console.log(
    `Created demo account ${result.email} with ${result.budgets} budgets, ` +
      `${result.incomes} income entries and ${result.expenses} expenses.\n` +
      'Sign in with that email and the SEED_DEMO_PASSWORD from your .env.',
  );
}

main().catch((error: Error) => {
  // Print the reason only, never connection strings or secrets.
  console.error(`Seeding failed: ${error?.name}: ${error?.message}`);
  process.exit(1);
});
