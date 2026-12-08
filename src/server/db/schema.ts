import { relations, sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  check,
  date,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

/*
 * Database schema.
 *
 * Money columns hold whole naira as integers (bigint). There are no decimals
 * and no floats anywhere: the API rejects amounts that are not whole numbers.
 */

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

/** Whole naira. `mode: 'number'` is safe because amounts are capped at ₦1 trillion. */
const naira = (name: string) => bigint(name, { mode: 'number' });

/* ------------------------------------------------------------------ */
/* Better Auth tables. Field names match Better Auth 1.7's core schema. */
/* ------------------------------------------------------------------ */

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  ...timestamps,
});

export const session = pgTable(
  'session',
  {
    id: text('id').primaryKey(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    token: text('token').notNull().unique(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    ...timestamps,
  },
  (t) => [index('session_user_id_idx').on(t.userId)],
);

export const account = pgTable(
  'account',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
    scope: text('scope'),
    /** Password hash for email and password sign-in. Never returned by the API. */
    password: text('password'),
    ...timestamps,
  },
  (t) => [index('account_user_id_idx').on(t.userId)],
);

export const verification = pgTable(
  'verification',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    ...timestamps,
  },
  (t) => [index('verification_identifier_idx').on(t.identifier)],
);

/* ------------------------------------------------------------------ */
/* App tables. Every row carries user_id so queries can always be      */
/* scoped to the signed-in user without a join.                        */
/* ------------------------------------------------------------------ */

export const categories = pgTable(
  'categories',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 50 }).notNull(),
    /** Hex colour such as #7C3AED. */
    color: varchar('color', { length: 7 }).notNull(),
    ...timestamps,
  },
  (t) => [
    // One category name per user, ignoring case ("Food" and "food" clash).
    uniqueIndex('categories_user_name_uq').on(t.userId, sql`lower(${t.name})`),
    check('categories_color_hex', sql`${t.color} ~ '^#[0-9A-Fa-f]{6}$'`),
  ],
);

export const budgets = pgTable(
  'budgets',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 100 }).notNull(),
    purpose: varchar('purpose', { length: 255 }).notNull().default(''),
    startDate: date('start_date', { mode: 'string' }).notNull(),
    endDate: date('end_date', { mode: 'string' }).notNull(),
    ...timestamps,
  },
  (t) => [
    index('budgets_user_created_idx').on(t.userId, t.createdAt.desc()),
    check('budgets_dates_order', sql`${t.endDate} >= ${t.startDate}`),
  ],
);

/** Regular income repeats (salary, rent received); one-off income does not. */
export const incomeFrequency = pgEnum('income_frequency', ['regular', 'one_off']);

/**
 * Income. `budget_id` is optional: income without a budget is normal tracking.
 * Deleting a budget unlinks its income unless the user chooses to delete it too.
 */
export const incomes = pgTable(
  'incomes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    budgetId: uuid('budget_id').references(() => budgets.id, { onDelete: 'set null' }),
    name: varchar('name', { length: 100 }).notNull(),
    amount: naira('amount').notNull(),
    frequency: incomeFrequency('frequency').notNull().default('regular'),
    receivedOn: date('received_on', { mode: 'string' }).notNull(),
    ...timestamps,
  },
  (t) => [
    index('incomes_budget_idx').on(t.budgetId),
    index('incomes_user_date_idx').on(t.userId, t.receivedOn.desc()),
    check('incomes_amount_positive', sql`${t.amount} > 0`),
  ],
);

export const expenses = pgTable(
  'expenses',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    // Optional: an expense without a budget is normal tracking.
    budgetId: uuid('budget_id').references(() => budgets.id, { onDelete: 'set null' }),
    // A category that still has expenses cannot be deleted.
    categoryId: uuid('category_id')
      .notNull()
      .references(() => categories.id, { onDelete: 'restrict' }),
    narration: varchar('narration', { length: 120 }).notNull(),
    amount: naira('amount').notNull(),
    spentOn: date('spent_on', { mode: 'string' }).notNull(),
    ...timestamps,
  },
  (t) => [
    index('expenses_budget_date_idx').on(t.budgetId, t.spentOn.desc()),
    index('expenses_category_idx').on(t.categoryId),
    index('expenses_user_date_idx').on(t.userId, t.spentOn.desc()),
    check('expenses_amount_positive', sql`${t.amount} > 0`),
  ],
);

/* ------------------------------------------------------------------ */
/* Relations (for Drizzle's relational query API)                     */
/* ------------------------------------------------------------------ */

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  categories: many(categories),
  budgets: many(budgets),
  incomes: many(incomes),
  expenses: many(expenses),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const categoryRelations = relations(categories, ({ one, many }) => ({
  user: one(user, { fields: [categories.userId], references: [user.id] }),
  expenses: many(expenses),
}));

export const budgetRelations = relations(budgets, ({ one, many }) => ({
  user: one(user, { fields: [budgets.userId], references: [user.id] }),
  incomes: many(incomes),
  expenses: many(expenses),
}));

export const incomeRelations = relations(incomes, ({ one }) => ({
  user: one(user, { fields: [incomes.userId], references: [user.id] }),
  budget: one(budgets, { fields: [incomes.budgetId], references: [budgets.id] }),
}));

export const expenseRelations = relations(expenses, ({ one }) => ({
  user: one(user, { fields: [expenses.userId], references: [user.id] }),
  budget: one(budgets, { fields: [expenses.budgetId], references: [budgets.id] }),
  category: one(categories, { fields: [expenses.categoryId], references: [categories.id] }),
}));

export type Budget = typeof budgets.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Income = typeof incomes.$inferSelect;
export type Expense = typeof expenses.$inferSelect;
