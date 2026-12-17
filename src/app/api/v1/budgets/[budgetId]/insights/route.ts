import { getBudgetInsights } from '@/server/data/insights';
import { ok, parseId, parseQuery, withAuth } from '@/server/http';
import { insightsQuery } from '@/server/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/v1/budgets/:budgetId/insights?month|from&to&today — pace, safe to
 * spend per day, projected total, spending per day and the five biggest expenses.
 */
export const GET = withAuth<{ budgetId: string }>(async ({ request, user, params }) => {
  const budgetId = parseId(params.budgetId, 'Budget');
  const filter = parseQuery(request, insightsQuery);
  return ok(await getBudgetInsights(user.id, budgetId, filter));
});
