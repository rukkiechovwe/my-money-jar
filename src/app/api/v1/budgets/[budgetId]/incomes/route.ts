import { getOwnedBudget } from '@/server/data/budgets';
import { clampDate, todayIn } from '@/lib/budget-math';
import { createIncome, listAllIncomes } from '@/server/data/incomes';
import { ok, parseBody, parseId, withAuth } from '@/server/http';
import { createBudgetIncomeBody } from '@/server/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Params = { budgetId: string };

/** GET /api/v1/budgets/:budgetId/incomes */
export const GET = withAuth<Params>(async ({ user, params }) => {
  const budgetId = parseId(params.budgetId, 'Budget');
  await getOwnedBudget(user.id, budgetId);
  return ok(await listAllIncomes(user.id, { budgetId }));
});

/**
 * POST /api/v1/budgets/:budgetId/incomes — { name, amount, date?, frequency? }
 * Without a date, today is used, moved into the budget's dates if it falls outside them.
 */
export const POST = withAuth<Params>(async ({ request, user, params }) => {
  const budgetId = parseId(params.budgetId, 'Budget');
  const body = await parseBody(request, createBudgetIncomeBody);
  const budget = await getOwnedBudget(user.id, budgetId);
  const date = body.date ?? clampDate(todayIn(), budget.startDate, budget.endDate);
  return ok(await createIncome(user.id, { ...body, date, budgetId }), 'Income added', 201);
});
