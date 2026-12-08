import { createBudget, listBudgets } from '@/server/data/budgets';
import { ok, parseBody, parseQuery, withAuth } from '@/server/http';
import { createBudgetBody, listQuery } from '@/server/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET /api/v1/budgets?page&limit — the user's budgets with totals, newest first. */
export const GET = withAuth(async ({ request, user }) => {
  const { page, limit } = parseQuery(request, listQuery);
  return ok(await listBudgets(user.id, page, limit));
});

/** POST /api/v1/budgets — create a budget. */
export const POST = withAuth(async ({ request, user }) => {
  const body = await parseBody(request, createBudgetBody);
  return ok(await createBudget(user.id, body), 'Budget created', 201);
});
