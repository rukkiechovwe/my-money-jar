import { getSummary } from '@/server/data/summary';
import { ok, parseQuery, withAuth } from '@/server/http';
import { summaryQuery } from '@/server/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET /api/v1/summary?month&budgetId — { month, totalIncome, totalExpense, amountLeft }. */
export const GET = withAuth(async ({ request, user }) => {
  const filter = parseQuery(request, summaryQuery);
  return ok(await getSummary(user.id, filter));
});
