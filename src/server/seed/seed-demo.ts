import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { getAuth } from '../auth';
import { getDb } from '../db';
import { budgets, categories, expenses, incomes, user } from '../db/schema';
import { runTogether } from '../data/shared';
import { buildDemoBudgets, buildDemoEntries } from './demo-data';

export interface SeedOptions {
  email: string;
  password: string;
  name?: string;
  /** Delete and recreate the demo user if it already exists. */
  reset?: boolean;
  /** YYYY-MM-DD to build dates from. Defaults to today (UTC). */
  today?: string;
}

export type SeedResult =
  | { status: 'exists'; email: string }
  | { status: 'created'; email: string; budgets: number; incomes: number; expenses: number };

/**
 * Creates a demo account with sample budgets, income and expenses.
 * The account is created through Better Auth, so the password is hashed and the
 * default categories are added exactly as for a real sign-up.
 */
export async function seedDemo(options: SeedOptions): Promise<SeedResult> {
  const db = getDb();
  const { email, password, reset = false } = options;
  const today = options.today ?? new Date().toISOString().slice(0, 10);

  const [existing] = await db.select({ id: user.id }).from(user).where(eq(user.email, email)).limit(1);
  if (existing && !reset) return { status: 'exists', email };
  if (existing) {
    // Removes the user's sessions, budgets, income, expenses and categories (cascade).
    await db.delete(user).where(eq(user.id, existing.id));
  }

  const signUp = await getAuth().api.signUpEmail({
    body: { name: options.name ?? 'Demo User', email, password },
  });
  const userId = signUp.user.id;

  const userCategories = await db.select().from(categories).where(eq(categories.userId, userId));
  const categoryId = (name: string) => {
    const found = userCategories.find((c) => c.name === name);
    if (!found) throw new Error(`Default category "${name}" is missing`);
    return found.id;
  };

  const demo = buildDemoBudgets(today);
  const queries: unknown[] = [];
  let incomeCount = 0;
  let expenseCount = 0;

  // Rows in one transaction share the same now(), so set creation times explicitly:
  // the first demo budget is the newest and shows at the top of the list.
  const now = Date.now();
  demo.forEach((budget, index) => {
    const budgetId = randomUUID();
    const createdAt = new Date(now - index * 60_000);
    queries.push(
      db.insert(budgets).values({
        id: budgetId,
        userId,
        name: budget.name,
        purpose: budget.purpose,
        startDate: budget.startDate,
        endDate: budget.endDate,
        createdAt,
        updatedAt: createdAt,
      }),
      db.insert(incomes).values(
        budget.incomes.map((i) => ({
          userId,
          budgetId,
          name: i.name,
          amount: i.amount,
          frequency: i.frequency,
          receivedOn: i.date,
        })),
      ),
      db.insert(expenses).values(
        budget.expenses.map((e) => ({
          userId,
          budgetId,
          categoryId: categoryId(e.category),
          narration: e.narration,
          amount: e.amount,
          spentOn: e.date,
        })),
      ),
    );
    incomeCount += budget.incomes.length;
    expenseCount += budget.expenses.length;
  });

  // Normal tracking: entries with no budget.
  const entries = buildDemoEntries(today);
  queries.push(
    db.insert(incomes).values(
      entries.incomes.map((i) => ({
        userId,
        name: i.name,
        amount: i.amount,
        frequency: i.frequency,
        receivedOn: i.date,
      })),
    ),
    db.insert(expenses).values(
      entries.expenses.map((e) => ({
        userId,
        categoryId: categoryId(e.category),
        narration: e.narration,
        amount: e.amount,
        spentOn: e.date,
      })),
    ),
  );
  incomeCount += entries.incomes.length;
  expenseCount += entries.expenses.length;
  await runTogether(db, queries);

  return {
    status: 'created',
    email,
    budgets: demo.length,
    incomes: incomeCount,
    expenses: expenseCount,
  };
}
