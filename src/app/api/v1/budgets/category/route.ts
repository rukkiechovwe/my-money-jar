import { createCategory, listCategories } from '@/server/data/categories';
import { ok, parseBody, withAuth } from '@/server/http';
import { categoryBody } from '@/server/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET /api/v1/budgets/category — the user's categories. */
export const GET = withAuth(async ({ user }) => ok(await listCategories(user.id)));

/** POST /api/v1/budgets/category — { name }. Extra fields such as subCategories are ignored. */
export const POST = withAuth(async ({ request, user }) => {
  const { name } = await parseBody(request, categoryBody);
  return ok(await createCategory(user.id, name), 'Category created', 201);
});
