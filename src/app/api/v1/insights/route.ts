import { getPeriodInsights } from '@/server/data/insights';
import { ok, parseQuery, withAuth } from '@/server/http';
import { periodInsightsQuery } from '@/server/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/v1/insights?month|from&to&budgetId&categoryId&today — pace, safe to
 * spend per day, projected total, spending per day and the five biggest expenses
 * for a period. categoryId narrows spending only.
 */
export const GET = withAuth(async ({ request, user }) => {
  const filter = parseQuery(request, periodInsightsQuery);
  return ok(await getPeriodInsights(user.id, filter));
});
