import { getOwnedBudget } from '@/server/data/budgets';
import { expenseDistribution } from '@/server/data/expenses';
import { ok, parseId, withAuth } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET /api/v1/budgets/:budgetId/expense/distribution — spending per category. */
export const GET = withAuth<{ budgetId: string }>(async ({ user, params }) => {
  const budgetId = parseId(params.budgetId, 'Budget');
  await getOwnedBudget(user.id, budgetId);
  return ok(await expenseDistribution(user.id, { budgetId }));
});
