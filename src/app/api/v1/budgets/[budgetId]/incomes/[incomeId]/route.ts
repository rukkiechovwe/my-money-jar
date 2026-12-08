import { getOwnedBudget } from '@/server/data/budgets';
import { deleteIncome, updateIncome } from '@/server/data/incomes';
import { ok, parseBody, parseId, withAuth } from '@/server/http';
import { updateBudgetIncomeBody } from '@/server/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Params = { budgetId: string; incomeId: string };

/** PUT /api/v1/budgets/:budgetId/incomes/:incomeId — { name?, amount?, date?, frequency? } */
export const PUT = withAuth<Params>(async ({ request, user, params }) => {
  const budgetId = parseId(params.budgetId, 'Budget');
  const incomeId = parseId(params.incomeId, 'Income');
  const body = await parseBody(request, updateBudgetIncomeBody);
  await getOwnedBudget(user.id, budgetId);
  return ok(await updateIncome(user.id, incomeId, body, budgetId), 'Income updated');
});

/** DELETE /api/v1/budgets/:budgetId/incomes/:incomeId */
export const DELETE = withAuth<Params>(async ({ user, params }) => {
  const budgetId = parseId(params.budgetId, 'Budget');
  const incomeId = parseId(params.incomeId, 'Income');
  await getOwnedBudget(user.id, budgetId);
  await deleteIncome(user.id, incomeId, budgetId);
  return ok(null, 'Income deleted');
});
