import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { z } from 'zod';
import { getDb, schema, type Database } from './db';
import { DEFAULT_CATEGORIES } from './default-categories';

/*
 * Better Auth: email and password only. Sessions live in an httpOnly cookie that
 * page JavaScript cannot read. Route handlers get the user from that session,
 * never from anything the client sends.
 */

const nameSchema = z
  .string({ error: 'Name is required' })
  .trim()
  .min(1, 'Name is required')
  .max(100, 'Name must be 100 characters or fewer');

/** Paths where the request body carries a `name` we must validate. */
const NAME_PATHS = new Set(['/sign-up/email', '/update-user']);

export function createAuth(db: Database) {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      'BETTER_AUTH_SECRET must be set to a random value of at least 32 characters. See .env.example.',
    );
  }

  return betterAuth({
    appName: 'Expense tracker',
    secret,
    baseURL: process.env.BETTER_AUTH_URL,
    database: drizzleAdapter(db, { provider: 'pg', schema }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      // Sign the user straight in after sign-up. There is no email verification step.
      autoSignIn: true,
      requireEmailVerification: false,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // refresh the expiry at most once a day
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (!NAME_PATHS.has(ctx.path) || !ctx.body || !('name' in ctx.body)) return;
        const result = nameSchema.safeParse(ctx.body.name);
        if (!result.success) {
          throw new APIError('BAD_REQUEST', { message: result.error.issues[0].message });
        }
        // Store the trimmed name.
        ctx.body.name = result.data;
      }),
    },
    databaseHooks: {
      user: {
        create: {
          // Give every new account the default categories.
          after: async (user) => {
            await db
              .insert(schema.categories)
              .values(DEFAULT_CATEGORIES.map((c) => ({ ...c, userId: user.id })))
              .onConflictDoNothing();
          },
        },
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;

let instance: Auth | undefined;

/** The app's Better Auth instance, created on first use. */
export function getAuth(): Auth {
  if (!instance) instance = createAuth(getDb());
  return instance;
}
