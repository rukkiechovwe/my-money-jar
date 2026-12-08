import { getOwnedBudget } from '@/server/data/budgets';
import { deleteExpense, updateExpense } from '@/server/data/expenses';
import { ok, parseBody, parseId, withAuth } from '@/server/http';
import { updateExpenseBody } from '@/server/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Params = { budgetId: string; expenseId: string };

/** PATCH /api/v1/budgets/:budgetId/expenses/:expenseId — { narration?, amount?, date?, categoryId? } */
export const PATCH = withAuth<Params>(async ({ request, user, params }) => {
  const budgetId = parseId(params.budgetId, 'Budget');
  const expenseId = parseId(params.expenseId, 'Expense');
  const body = await parseBody(request, updateExpenseBody);
  await getOwnedBudget(user.id, budgetId);
  return ok(await updateExpense(user.id, expenseId, body, budgetId), 'Expense updated');
});

/** DELETE /api/v1/budgets/:budgetId/expenses/:expenseId */
export const DELETE = withAuth<Params>(async ({ user, params }) => {
  const budgetId = parseId(params.budgetId, 'Budget');
  const expenseId = parseId(params.expenseId, 'Expense');
  await getOwnedBudget(user.id, budgetId);
  await deleteExpense(user.id, expenseId, budgetId);
  return ok(null, 'Expense deleted');
});
