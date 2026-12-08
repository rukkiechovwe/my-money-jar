import { deleteExpense, updateExpense } from '@/server/data/expenses';
import { ok, parseBody, parseId, withAuth } from '@/server/http';
import { updateStandaloneExpenseBody } from '@/server/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Params = { expenseId: string };

/**
 * PATCH /api/v1/expenses/:expenseId — { narration?, amount?, date?, categoryId?, budgetId? }
 * budgetId: null takes the expense out of its budget.
 */
export const PATCH = withAuth<Params>(async ({ request, user, params }) => {
  const expenseId = parseId(params.expenseId, 'Expense');
  const body = await parseBody(request, updateStandaloneExpenseBody);
  return ok(await updateExpense(user.id, expenseId, body), 'Expense updated');
});

/** DELETE /api/v1/expenses/:expenseId */
export const DELETE = withAuth<Params>(async ({ user, params }) => {
  const expenseId = parseId(params.expenseId, 'Expense');
  await deleteExpense(user.id, expenseId);
  return ok(null, 'Expense deleted');
});
