import { duplicateBudget } from '@/server/data/budgets';
import { ok, parseId, withAuth } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** POST /api/v1/budgets/:budgetId/duplicate — copy the budget and its regular income. */
export const POST = withAuth<{ budgetId: string }>(async ({ user, params }) => {
  const budgetId = parseId(params.budgetId, 'Budget');
  return ok(await duplicateBudget(user.id, budgetId), 'Budget duplicated', 201);
});
