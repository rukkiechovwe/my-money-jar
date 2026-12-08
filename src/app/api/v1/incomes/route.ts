import { createIncome, listIncomes } from '@/server/data/incomes';
import { ok, parseBody, parseQuery, withAuth } from '@/server/http';
import { createIncomeBody, incomeListQuery } from '@/server/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/v1/incomes?page&limit&month&budgetId
 * All of the user's income, newest first. budgetId=none lists income not in a budget.
 */
export const GET = withAuth(async ({ request, user }) => {
  const { page, limit, ...filter } = parseQuery(request, incomeListQuery);
  return ok(await listIncomes(user.id, filter, page, limit));
});

/** POST /api/v1/incomes — { name, amount, date, frequency?, budgetId? }. frequency defaults to regular. */
export const POST = withAuth(async ({ request, user }) => {
  const body = await parseBody(request, createIncomeBody);
  return ok(await createIncome(user.id, body), 'Income added', 201);
});
