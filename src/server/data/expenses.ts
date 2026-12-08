import { and, count, desc, eq, gte, isNull, lte, sql, type SQL } from 'drizzle-orm';
import { dateToIso, filterDates, pageMeta, spendingByCategory, toNaira } from '@/lib/budget-math';
import { getDb } from '../db';
import { budgets, categories, expenses } from '../db/schema';
import { notFound } from '../http';
import { checkBudgetLink } from './budget-link';
import { categoryView, getOwnedCategory } from './categories';
import { budgetLinkView, sqlSum, type EntryFilter } from './shared';

type ExpenseRow = typeof expenses.$inferSelect;
type CategoryRow = typeof categories.$inferSelect;

/** Response shape: the date as an ISO timestamp, with the category and budget embedded. */
export const expenseView = (
  e: ExpenseRow,
  c: Pick<CategoryRow, 'id' | 'name' | 'color'>,
  budget: { id: string; name: string } | null,
) => ({
  id: e.id,
  uid: e.id,
  narration: e.narration,
  amount: e.amount,
  date: dateToIso(e.spentOn),
  category: categoryView(c),
  budget: budgetLinkView(budget),
});

/** WHERE clause for a filter. Always limited to this user's rows. */
export function expenseWhere(userId: string, filter: EntryFilter = {}): SQL | undefined {
  const conditions: (SQL | undefined)[] = [eq(expenses.userId, userId)];
  if (filter.budgetId === 'none') conditions.push(isNull(expenses.budgetId));
  else if (filter.budgetId) conditions.push(eq(expenses.budgetId, filter.budgetId));
  if (filter.categoryId) conditions.push(eq(expenses.categoryId, filter.categoryId));
  const dates = filterDates(filter);
  if (dates) conditions.push(gte(expenses.spentOn, dates.startDate), lte(expenses.spentOn, dates.endDate));
  return and(...conditions);
}

/** Newest first, a page at a time, with the total for the whole filter. */
export async function listExpenses(userId: string, filter: EntryFilter, page: number, limit: number) {
  const db = getDb();
  const where = expenseWhere(userId, filter);
  const [rows, [{ records, total }]] = await Promise.all([
    db
      .select({
        expense: expenses,
        category: categories,
        budget: { id: budgets.id, name: budgets.name },
      })
      .from(expenses)
      .innerJoin(categories, eq(categories.id, expenses.categoryId))
      .leftJoin(budgets, eq(budgets.id, expenses.budgetId))
      .where(where)
      .orderBy(desc(expenses.spentOn), desc(expenses.createdAt))
      .limit(limit)
      .offset((page - 1) * limit),
    db.select({ records: count(), total: sqlSum(expenses.amount) }).from(expenses).where(where),
  ]);
  return {
    ...pageMeta(records, page, limit),
    totalAmount: toNaira(total),
    docs: rows.map((r) => expenseView(r.expense, r.category, r.budget)),
  };
}

export async function createExpense(
  userId: string,
  input: {
    narration: string;
    amount: number;
    date: string;
    categoryId: string;
    budgetId?: string | null;
  },
) {
  // The category and the budget must be this user's too.
  const category = await getOwnedCategory(userId, input.categoryId);
  const budget = await checkBudgetLink(userId, input.budgetId ?? null, input.date);
  const [row] = await getDb()
    .insert(expenses)
    .values({
      userId,
      budgetId: budget?.id ?? null,
      categoryId: category.id,
      narration: input.narration,
      amount: input.amount,
      spentOn: input.date,
    })
    .returning();
  return expenseView(row, category, budget);
}

/** The expense if it belongs to this user (and to `inBudget`, when given), otherwise a 404. */
async function getOwnedExpense(userId: string, expenseId: string, inBudget?: string) {
  const [row] = await getDb()
    .select()
    .from(expenses)
    .where(
      and(
        eq(expenses.id, expenseId),
        eq(expenses.userId, userId),
        inBudget ? eq(expenses.budgetId, inBudget) : undefined,
      ),
    )
    .limit(1);
  if (!row) throw notFound('Expense');
  return row;
}

export async function updateExpense(
  userId: string,
  expenseId: string,
  input: {
    narration?: string;
    amount?: number;
    date?: string;
    categoryId?: string;
    budgetId?: string | null;
  },
  inBudget?: string,
) {
  const current = await getOwnedExpense(userId, expenseId, inBudget);
  const category = await getOwnedCategory(userId, input.categoryId ?? current.categoryId);
  // Check the link against the budget and date the expense ends up with.
  const budgetId = input.budgetId === undefined ? current.budgetId : input.budgetId;
  const budget = await checkBudgetLink(userId, budgetId, input.date ?? current.spentOn);

  const [row] = await getDb()
    .update(expenses)
    .set({
      narration: input.narration,
      amount: input.amount,
      spentOn: input.date,
      categoryId: input.categoryId ? category.id : undefined,
      budgetId: input.budgetId === undefined ? undefined : (budget?.id ?? null),
    })
    .where(and(eq(expenses.id, expenseId), eq(expenses.userId, userId)))
    .returning();
  if (!row) throw notFound('Expense');
  return expenseView(row, category, budget);
}

export async function deleteExpense(userId: string, expenseId: string, inBudget?: string) {
  const deleted = await getDb()
    .delete(expenses)
    .where(
      and(
        eq(expenses.id, expenseId),
        eq(expenses.userId, userId),
        inBudget ? eq(expenses.budgetId, inBudget) : undefined,
      ),
    )
    .returning({ id: expenses.id });
  if (deleted.length === 0) throw notFound('Expense');
}

/** Spending per category for the Analysis chart. */
export async function expenseDistribution(userId: string, filter: EntryFilter) {
  const rows = await getDb()
    .select({
      id: categories.id,
      name: categories.name,
      color: categories.color,
      amount: sql<string>`sum(${expenses.amount})`,
    })
    .from(expenses)
    .innerJoin(categories, eq(categories.id, expenses.categoryId))
    .where(expenseWhere(userId, filter))
    .groupBy(categories.id, categories.name, categories.color);
  return spendingByCategory(rows.map((r) => ({ ...r, amount: toNaira(r.amount) })));
}
