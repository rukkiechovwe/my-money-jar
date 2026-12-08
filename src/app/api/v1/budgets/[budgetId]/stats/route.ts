import { getBudgetTotals, getOwnedBudget } from '@/server/data/budgets';
import { ok, parseId, withAuth } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET /api/v1/budgets/:budgetId/stats — { totalIncome, totalExpense, amountLeft }. */
export const GET = withAuth<{ budgetId: string }>(async ({ user, params }) => {
  const budgetId = parseId(params.budgetId, 'Budget');
  await getOwnedBudget(user.id, budgetId);
  return ok(await getBudgetTotals(user.id, budgetId));
});
