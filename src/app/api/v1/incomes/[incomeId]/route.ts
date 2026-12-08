import { deleteIncome, updateIncome } from '@/server/data/incomes';
import { ok, parseBody, parseId, withAuth } from '@/server/http';
import { updateIncomeBody } from '@/server/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Params = { incomeId: string };

/**
 * PATCH /api/v1/incomes/:incomeId — { name?, amount?, date?, frequency?, budgetId? }
 * budgetId: null takes the income out of its budget.
 */
export const PATCH = withAuth<Params>(async ({ request, user, params }) => {
  const incomeId = parseId(params.incomeId, 'Income');
  const body = await parseBody(request, updateIncomeBody);
  return ok(await updateIncome(user.id, incomeId, body), 'Income updated');
});

/** DELETE /api/v1/incomes/:incomeId */
export const DELETE = withAuth<Params>(async ({ user, params }) => {
  const incomeId = parseId(params.incomeId, 'Income');
  await deleteIncome(user.id, incomeId);
  return ok(null, 'Income deleted');
});
