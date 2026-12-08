import { expenseDistribution } from '@/server/data/expenses';
import { ok, parseQuery, withAuth } from '@/server/http';
import { expenseFilterQuery } from '@/server/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET /api/v1/expenses/distribution?month&budgetId&categoryId — spending per category. */
export const GET = withAuth(async ({ request, user }) => {
  const filter = parseQuery(request, expenseFilterQuery);
  return ok(await expenseDistribution(user.id, filter));
});
