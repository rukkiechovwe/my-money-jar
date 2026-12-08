import { createExpense, listExpenses } from '@/server/data/expenses';
import { ok, parseBody, parseQuery, withAuth } from '@/server/http';
import { createStandaloneExpenseBody, expenseListQuery } from '@/server/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/v1/expenses?page&limit&month&budgetId&categoryId
 * All of the user's expenses, newest first. budgetId=none lists expenses not in a budget.
 */
export const GET = withAuth(async ({ request, user }) => {
  const { page, limit, ...filter } = parseQuery(request, expenseListQuery);
  return ok(await listExpenses(user.id, filter, page, limit));
});

/** POST /api/v1/expenses — { narration, amount, date, categoryId, budgetId? } */
export const POST = withAuth(async ({ request, user }) => {
  const body = await parseBody(request, createStandaloneExpenseBody);
  return ok(await createExpense(user.id, body), 'Expense added', 201);
});
