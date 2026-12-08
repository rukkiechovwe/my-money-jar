import { budgetTotals, toNaira } from '@/lib/budget-math';
import { getDb } from '../db';
import { expenses, incomes } from '../db/schema';
import { expenseWhere } from './expenses';
import { incomeWhere } from './incomes';
import { sqlSum, type EntryFilter } from './shared';

/**
 * Income, spending and what is left for a filter: a month, a budget, entries
 * with no budget, or a mix. Used by the home page and the Transactions page.
 */
export async function getSummary(userId: string, filter: EntryFilter) {
  const db = getDb();
  const [[income], [expense]] = await Promise.all([
    db.select({ total: sqlSum(incomes.amount) }).from(incomes).where(incomeWhere(userId, filter)),
    db.select({ total: sqlSum(expenses.amount) }).from(expenses).where(expenseWhere(userId, filter)),
  ]);
  return {
    month: filter.month ?? null,
    ...budgetTotals(toNaira(income.total), toNaira(expense.total)),
  };
}
