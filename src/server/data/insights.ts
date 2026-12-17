import { desc, eq, sql } from 'drizzle-orm';
import {
  budgetPace,
  budgetTotals,
  busiestWeekday,
  dateToIso,
  filterDates,
  sumNaira,
  todayIn,
  toNaira,
} from '@/lib/budget-math';
import { getDb } from '../db';
import { categories, expenses } from '../db/schema';
import { getOwnedBudget } from './budgets';
import { categoryView } from './categories';
import { expenseWhere } from './expenses';
import { getSummary } from './summary';

type DateFilter = { month?: string; from?: string; to?: string; today?: string };

type InsightsScope = {
  startDate: string;
  endDate: string;
  today: string;
  /** A budget id, or "none" for entries outside any budget. */
  budgetId?: string;
  /** Narrows spending only; income has no category. */
  categoryId?: string;
};

/**
 * The Analysis tab: pace, safe to spend per day, projection, spending per day
 * and the five biggest expenses, for a period and optional filters.
 */
async function getInsights(userId: string, scope: InsightsScope) {
  const { startDate, endDate, today, budgetId, categoryId } = scope;
  const range = { budgetId, from: startDate, to: endDate };
  const spending = { ...range, categoryId };

  const db = getDb();
  const [totals, dailyRows, topRows] = await Promise.all([
    getSummary(userId, range),
    db
      .select({ date: expenses.spentOn, amount: sql<string>`sum(${expenses.amount})` })
      .from(expenses)
      .where(expenseWhere(userId, spending))
      .groupBy(expenses.spentOn)
      .orderBy(expenses.spentOn),
    db
      .select({ expense: expenses, category: categories })
      .from(expenses)
      .innerJoin(categories, eq(categories.id, expenses.categoryId))
      .where(expenseWhere(userId, spending))
      .orderBy(desc(expenses.amount), desc(expenses.spentOn))
      .limit(5),
  ]);

  const daily = dailyRows.map((r) => ({ date: r.date, amount: toNaira(r.amount) }));
  // Spending follows the category filter; income never does.
  const { totalIncome, totalExpense, amountLeft } = budgetTotals(
    totals.totalIncome,
    categoryId ? sumNaira(daily.map((d) => d.amount)) : totals.totalExpense,
  );
  return {
    startDate,
    endDate,
    today,
    totalIncome,
    totalExpense,
    amountLeft,
    ...budgetPace({ startDate, endDate, today, totalIncome, totalExpense }),
    daily,
    busiestWeekday: busiestWeekday(daily),
    topExpenses: topRows.map(({ expense, category }) => ({
      id: expense.id,
      narration: expense.narration,
      amount: expense.amount,
      date: dateToIso(expense.spentOn),
      category: categoryView(category),
    })),
  };
}

/** One budget: the whole budget, or the chosen dates cut to the budget's own. */
export async function getBudgetInsights(userId: string, budgetId: string, filter: DateFilter) {
  const budget = await getOwnedBudget(userId, budgetId);
  const chosen = filterDates(filter);
  return getInsights(userId, {
    startDate: chosen && chosen.startDate > budget.startDate ? chosen.startDate : budget.startDate,
    endDate: chosen && chosen.endDate < budget.endDate ? chosen.endDate : budget.endDate,
    today: filter.today ?? todayIn(),
    budgetId,
  });
}

/** The Transactions page: a month or from/to period, optionally one budget (or none) and one category. */
export async function getPeriodInsights(
  userId: string,
  filter: DateFilter & { budgetId?: string; categoryId?: string },
) {
  // Validation guarantees a period.
  const dates = filterDates(filter)!;
  return getInsights(userId, {
    ...dates,
    today: filter.today ?? todayIn(),
    budgetId: filter.budgetId,
    categoryId: filter.categoryId,
  });
}
