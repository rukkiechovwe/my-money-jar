import { getOwnedBudget } from '@/server/data/budgets';
import { listExpenses } from '@/server/data/expenses';
import { ok, parseId, parseQuery, withAuth } from '@/server/http';
import { listQuery } from '@/server/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET /api/v1/budgets/:budgetId/expenses?page&limit — newest first, with category. */
export const GET = withAuth<{ budgetId: string }>(async ({ request, user, params }) => {
  const budgetId = parseId(params.budgetId, 'Budget');
  const { page, limit } = parseQuery(request, listQuery);
  await getOwnedBudget(user.id, budgetId);
  return ok(await listExpenses(user.id, { budgetId }, page, limit));
});
