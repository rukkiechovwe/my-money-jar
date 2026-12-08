import { randomUUID } from 'node:crypto';
import { and, count, desc, eq, gt, lt, or, sql } from 'drizzle-orm';
import { budgetTotals, pageMeta, toNaira } from '@/lib/budget-math';
import { getDb } from '../db';
import { budgets, expenses, incomes } from '../db/schema';
import { HttpError, notFound } from '../http';
import { rethrowConstraint, runTogether } from './shared';

type BudgetRow = typeof budgets.$inferSelect;

/** List item shape the UI reads (budget cards, home page). */
export function budgetView(b: BudgetRow, totalIncome: number, totalExpenses: number) {
  return {
    uid: b.id,
    name: b.name,
    purpose: b.purpose,
    startDate: b.startDate,
    endDate: b.endDate,
    createdAt: b.createdAt.toISOString(),
    updatedAt: b.updatedAt.toISOString(),
    totalIncome,
    totalExpenses,
  };
}

/** Income and expense sums per budget, for this user only. */
function totalsSubqueries(userId: string) {
  const db = getDb();
  const incomeTotals = db
    .select({
      budgetId: incomes.budgetId,
      total: sql<string>`coalesce(sum(${incomes.amount}), 0)`.as('income_total'),
    })
    .from(incomes)
    .where(eq(incomes.userId, userId))
    .groupBy(incomes.budgetId)
    .as('income_totals');
  const expenseTotals = db
    .select({
      budgetId: expenses.budgetId,
      total: sql<string>`coalesce(sum(${expenses.amount}), 0)`.as('expense_total'),
    })
    .from(expenses)
    .where(eq(expenses.userId, userId))
    .groupBy(expenses.budgetId)
    .as('expense_totals');
  return { incomeTotals, expenseTotals };
}

export async function listBudgets(userId: string, page: number, limit: number) {
  const db = getDb();
  const { incomeTotals, expenseTotals } = totalsSubqueries(userId);
  const [rows, [{ value: totalRecords }]] = await Promise.all([
    db
      .select({ budget: budgets, income: incomeTotals.total, expense: expenseTotals.total })
      .from(budgets)
      .leftJoin(incomeTotals, eq(incomeTotals.budgetId, budgets.id))
      .leftJoin(expenseTotals, eq(expenseTotals.budgetId, budgets.id))
      .where(eq(budgets.userId, userId))
      .orderBy(desc(budgets.createdAt), desc(budgets.id))
      .limit(limit)
      .offset((page - 1) * limit),
    db.select({ value: count() }).from(budgets).where(eq(budgets.userId, userId)),
  ]);
  return {
    ...pageMeta(totalRecords, page, limit),
    docs: rows.map((r) => budgetView(r.budget, toNaira(r.income), toNaira(r.expense))),
  };
}

/** The budget if it belongs to this user, otherwise a 404. */
export async function getOwnedBudget(userId: string, budgetId: string) {
  const [row] = await getDb()
    .select()
    .from(budgets)
    .where(and(eq(budgets.id, budgetId), eq(budgets.userId, userId)))
    .limit(1);
  if (!row) throw notFound('Budget');
  return row;
}

export async function getBudgetTotals(userId: string, budgetId: string) {
  const db = getDb();
  const [[income], [expense]] = await Promise.all([
    db
      .select({ total: sql<string>`coalesce(sum(${incomes.amount}), 0)` })
      .from(incomes)
      .where(and(eq(incomes.budgetId, budgetId), eq(incomes.userId, userId))),
    db
      .select({ total: sql<string>`coalesce(sum(${expenses.amount}), 0)` })
      .from(expenses)
      .where(and(eq(expenses.budgetId, budgetId), eq(expenses.userId, userId))),
  ]);
  return budgetTotals(toNaira(income.total), toNaira(expense.total));
}

/** Budget details page. */
export async function getBudgetDetails(userId: string, budgetId: string) {
  const budget = await getOwnedBudget(userId, budgetId);
  const totals = await getBudgetTotals(userId, budgetId);
  return {
    ...budgetView(budget, totals.totalIncome, totals.totalExpense),
    totalAmountLeft: totals.amountLeft,
  };
}

type BudgetInput = { name: string; purpose: string; startDate: string; endDate: string };

export async function createBudget(userId: string, input: BudgetInput) {
  try {
    const [row] = await getDb()
      .insert(budgets)
      .values({ ...input, userId })
      .returning();
    return budgetView(row, 0, 0);
  } catch (error) {
    rethrowConstraint(error, 'End date cannot be before the start date');
  }
}

export async function updateBudget(userId: string, budgetId: string, input: Partial<BudgetInput>) {
  const current = await getOwnedBudget(userId, budgetId);
  // Check the date order against whichever dates the budget ends up with.
  const startDate = input.startDate ?? current.startDate;
  const endDate = input.endDate ?? current.endDate;
  if (endDate < startDate) {
    throw new HttpError(400, 'End date cannot be before the start date', [
      { field: 'endDate', message: 'End date cannot be before the start date' },
    ]);
  }
  if (startDate !== current.startDate || endDate !== current.endDate) {
    await assertEntriesFitDates(userId, budgetId, startDate, endDate);
  }
  const [row] = await getDb()
    .update(budgets)
    .set(input)
    .where(and(eq(budgets.id, budgetId), eq(budgets.userId, userId)))
    .returning();
  if (!row) throw notFound('Budget');
  const totals = await getBudgetTotals(userId, budgetId);
  return budgetView(row, totals.totalIncome, totals.totalExpense);
}

/**
 * Linked income and expenses must stay within the budget's dates, so new dates
 * that would leave some outside are refused (409) until they are moved or unlinked.
 */
async function assertEntriesFitDates(userId: string, budgetId: string, startDate: string, endDate: string) {
  const db = getDb();
  const [[{ value: outsideIncome }], [{ value: outsideExpenses }]] = await Promise.all([
    db
      .select({ value: count() })
      .from(incomes)
      .where(
        and(
          eq(incomes.budgetId, budgetId),
          eq(incomes.userId, userId),
          or(lt(incomes.receivedOn, startDate), gt(incomes.receivedOn, endDate)),
        ),
      ),
    db
      .select({ value: count() })
      .from(expenses)
      .where(
        and(
          eq(expenses.budgetId, budgetId),
          eq(expenses.userId, userId),
          or(lt(expenses.spentOn, startDate), gt(expenses.spentOn, endDate)),
        ),
      ),
  ]);
  const outside = outsideIncome + outsideExpenses;
  if (outside > 0) {
    const entries = outside === 1 ? '1 income or expense is' : `${outside} incomes or expenses are`;
    throw new HttpError(
      409,
      `${entries} dated outside these dates. Change their dates or remove them from this budget first.`,
    );
  }
}

/**
 * Deletes a budget. With `keepEntries` its income and expenses stay as normal
 * entries (unlinked); otherwise they are deleted with it. One transaction either way.
 */
export async function deleteBudget(userId: string, budgetId: string, keepEntries: boolean) {
  const db = getDb();
  await getOwnedBudget(userId, budgetId);
  const inThisBudget = <T extends typeof incomes | typeof expenses>(table: T) =>
    and(eq(table.budgetId, budgetId), eq(table.userId, userId));
  const queries = keepEntries
    ? [
        db.update(incomes).set({ budgetId: null }).where(inThisBudget(incomes)),
        db.update(expenses).set({ budgetId: null }).where(inThisBudget(expenses)),
      ]
    : [db.delete(incomes).where(inThisBudget(incomes)), db.delete(expenses).where(inThisBudget(expenses))];
  await runTogether(db, [
    ...queries,
    db.delete(budgets).where(and(eq(budgets.id, budgetId), eq(budgets.userId, userId))),
  ]);
}

/**
 * Copies a budget and its regular income (not one-off income, not expenses) in
 * one transaction. The copy has the same dates, so the income keeps its dates.
 */
export async function duplicateBudget(userId: string, budgetId: string) {
  const db = getDb();
  const source = await getOwnedBudget(userId, budgetId);
  const regularIncome = await db
    .select()
    .from(incomes)
    .where(
      and(
        eq(incomes.budgetId, budgetId),
        eq(incomes.userId, userId),
        eq(incomes.frequency, 'regular'),
      ),
    );

  const newId = randomUUID();
  const name = `${source.name} (copy)`.slice(0, 100);
  const queries: unknown[] = [
    db.insert(budgets).values({
      id: newId,
      userId,
      name,
      purpose: source.purpose,
      startDate: source.startDate,
      endDate: source.endDate,
    }),
  ];
  if (regularIncome.length > 0) {
    queries.push(
      db.insert(incomes).values(
        regularIncome.map((i) => ({
          userId,
          budgetId: newId,
          name: i.name,
          amount: i.amount,
          frequency: i.frequency,
          receivedOn: i.receivedOn,
        })),
      ),
    );
  }
  await runTogether(db, queries);

  const copy = await getOwnedBudget(userId, newId);
  const totalIncome = regularIncome.reduce((sum, i) => sum + i.amount, 0);
  return budgetView(copy, toNaira(totalIncome), 0);
}
