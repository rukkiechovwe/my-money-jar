import { and, count, desc, eq, gte, isNull, lte, type SQL } from 'drizzle-orm';
import { dateToIso, filterDates, pageMeta, toNaira } from '@/lib/budget-math';
import { getDb } from '../db';
import { budgets, incomes } from '../db/schema';
import { notFound } from '../http';
import { checkBudgetLink } from './budget-link';
import { budgetLinkView, sqlSum, type EntryFilter } from './shared';

type IncomeRow = typeof incomes.$inferSelect;
type Frequency = IncomeRow['frequency'];

/** Response shape. `id` and `uid` are the same value; the UI uses `uid`. */
export const incomeView = (i: IncomeRow, budget: { id: string; name: string } | null) => ({
  id: i.id,
  uid: i.id,
  name: i.name,
  amount: i.amount,
  date: dateToIso(i.receivedOn),
  frequency: i.frequency,
  budget: budgetLinkView(budget),
  createdAt: i.createdAt.toISOString(),
  updatedAt: i.updatedAt.toISOString(),
});

/** WHERE clause for a filter. Always limited to this user's rows. */
export function incomeWhere(userId: string, filter: EntryFilter = {}): SQL | undefined {
  const conditions: (SQL | undefined)[] = [eq(incomes.userId, userId)];
  if (filter.budgetId === 'none') conditions.push(isNull(incomes.budgetId));
  else if (filter.budgetId) conditions.push(eq(incomes.budgetId, filter.budgetId));
  const dates = filterDates(filter);
  if (dates) conditions.push(gte(incomes.receivedOn, dates.startDate), lte(incomes.receivedOn, dates.endDate));
  return and(...conditions);
}

function selectWithBudget(userId: string, filter: EntryFilter) {
  return getDb()
    .select({ income: incomes, budget: { id: budgets.id, name: budgets.name } })
    .from(incomes)
    .leftJoin(budgets, eq(budgets.id, incomes.budgetId))
    .where(incomeWhere(userId, filter))
    .orderBy(desc(incomes.receivedOn), desc(incomes.createdAt))
    .$dynamic();
}

/** Newest first, a page at a time, with the total for the whole filter. */
export async function listIncomes(userId: string, filter: EntryFilter, page: number, limit: number) {
  const [rows, [{ records, total }]] = await Promise.all([
    selectWithBudget(userId, filter)
      .limit(limit)
      .offset((page - 1) * limit),
    getDb()
      .select({ records: count(), total: sqlSum(incomes.amount) })
      .from(incomes)
      .where(incomeWhere(userId, filter)),
  ]);
  return {
    ...pageMeta(records, page, limit),
    totalAmount: toNaira(total),
    docs: rows.map((r) => incomeView(r.income, r.budget)),
  };
}

/** Every income for a filter, without pages (the budget page's income tab). */
export async function listAllIncomes(userId: string, filter: EntryFilter) {
  const rows = await selectWithBudget(userId, filter);
  return rows.map((r) => incomeView(r.income, r.budget));
}

export async function createIncome(
  userId: string,
  input: { name: string; amount: number; date: string; frequency: Frequency; budgetId?: string | null },
) {
  const budget = await checkBudgetLink(userId, input.budgetId ?? null, input.date);
  const [row] = await getDb()
    .insert(incomes)
    .values({
      userId,
      budgetId: budget?.id ?? null,
      name: input.name,
      amount: input.amount,
      frequency: input.frequency,
      receivedOn: input.date,
    })
    .returning();
  return incomeView(row, budget);
}

/** The income if it belongs to this user (and to `inBudget`, when given), otherwise a 404. */
async function getOwnedIncome(userId: string, incomeId: string, inBudget?: string) {
  const [row] = await getDb()
    .select()
    .from(incomes)
    .where(
      and(
        eq(incomes.id, incomeId),
        eq(incomes.userId, userId),
        inBudget ? eq(incomes.budgetId, inBudget) : undefined,
      ),
    )
    .limit(1);
  if (!row) throw notFound('Income');
  return row;
}

export async function updateIncome(
  userId: string,
  incomeId: string,
  input: {
    name?: string;
    amount?: number;
    date?: string;
    frequency?: Frequency;
    budgetId?: string | null;
  },
  inBudget?: string,
) {
  const current = await getOwnedIncome(userId, incomeId, inBudget);
  // Check the link against the budget and date the income ends up with.
  const budgetId = input.budgetId === undefined ? current.budgetId : input.budgetId;
  const date = input.date ?? current.receivedOn;
  const budget = await checkBudgetLink(userId, budgetId, date);

  const [row] = await getDb()
    .update(incomes)
    .set({
      name: input.name,
      amount: input.amount,
      frequency: input.frequency,
      receivedOn: input.date,
      budgetId: input.budgetId === undefined ? undefined : (budget?.id ?? null),
    })
    .where(and(eq(incomes.id, incomeId), eq(incomes.userId, userId)))
    .returning();
  if (!row) throw notFound('Income');
  return incomeView(row, budget);
}

export async function deleteIncome(userId: string, incomeId: string, inBudget?: string) {
  const deleted = await getDb()
    .delete(incomes)
    .where(
      and(
        eq(incomes.id, incomeId),
        eq(incomes.userId, userId),
        inBudget ? eq(incomes.budgetId, inBudget) : undefined,
      ),
    )
    .returning({ id: incomes.id });
  if (deleted.length === 0) throw notFound('Income');
}
