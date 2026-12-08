import { deleteBudget, getBudgetDetails, updateBudget } from '@/server/data/budgets';
import { ok, parseBody, parseId, parseQuery, withAuth } from '@/server/http';
import { deleteBudgetQuery, updateBudgetBody } from '@/server/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Params = { budgetId: string };

/** GET /api/v1/budgets/:budgetId — budget details with totals. */
export const GET = withAuth<Params>(async ({ user, params }) => {
  const budgetId = parseId(params.budgetId, 'Budget');
  return ok(await getBudgetDetails(user.id, budgetId));
});

/** PATCH /api/v1/budgets/:budgetId — edit name, purpose or dates. */
export const PATCH = withAuth<Params>(async ({ request, user, params }) => {
  const budgetId = parseId(params.budgetId, 'Budget');
  const body = await parseBody(request, updateBudgetBody);
  return ok(await updateBudget(user.id, budgetId, body), 'Budget updated');
});

/**
 * DELETE /api/v1/budgets/:budgetId?keepEntries=true|false
 * true (the default) keeps its income and expenses as normal entries; false deletes them too.
 */
export const DELETE = withAuth<Params>(async ({ request, user, params }) => {
  const budgetId = parseId(params.budgetId, 'Budget');
  const { keepEntries } = parseQuery(request, deleteBudgetQuery);
  await deleteBudget(user.id, budgetId, keepEntries);
  return ok(null, keepEntries ? 'Budget deleted. Its income and expenses were kept.' : 'Budget deleted with its income and expenses');
});
