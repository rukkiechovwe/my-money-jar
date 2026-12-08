import { getOwnedBudget } from '@/server/data/budgets';
import { createExpense } from '@/server/data/expenses';
import { ok, parseBody, parseId, withAuth } from '@/server/http';
import { createExpenseBody } from '@/server/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Params = { budgetId: string; categoryId: string };

/** POST /api/v1/budgets/:budgetId/categories/:categoryId/expenses — { narration, amount, date }. The date must be within the budget's dates. */
export const POST = withAuth<Params>(async ({ request, user, params }) => {
  const budgetId = parseId(params.budgetId, 'Budget');
  const categoryId = parseId(params.categoryId, 'Category');
  const body = await parseBody(request, createExpenseBody);
  await getOwnedBudget(user.id, budgetId);
  return ok(await createExpense(user.id, { ...body, categoryId, budgetId }), 'Expense added', 201);
});
