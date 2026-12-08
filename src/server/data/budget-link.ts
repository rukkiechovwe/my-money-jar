import { isWithinRange } from '@/lib/budget-math';
import { HttpError } from '../http';
import { getOwnedBudget } from './budgets';

const formatDay = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

/**
 * Checks that an income or expense can be linked to a budget: the budget must be
 * the user's own (otherwise 404) and the entry's date must fall within its dates
 * (otherwise 400). Returns the budget, or null when there is no link.
 */
export async function checkBudgetLink(userId: string, budgetId: string | null, date: string) {
  if (!budgetId) return null;
  const budget = await getOwnedBudget(userId, budgetId);
  if (!isWithinRange(date, budget.startDate, budget.endDate)) {
    const message = `The date must be between ${formatDay(budget.startDate)} and ${formatDay(budget.endDate)} to add it to "${budget.name}"`;
    throw new HttpError(400, message, [{ field: 'date', message }]);
  }
  return budget;
}
