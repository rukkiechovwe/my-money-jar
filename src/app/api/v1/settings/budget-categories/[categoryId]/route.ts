import { deleteCategory, renameCategory } from '@/server/data/categories';
import { ok, parseBody, parseId, withAuth } from '@/server/http';
import { categoryBody } from '@/server/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Params = { categoryId: string };

/** PATCH /api/v1/settings/budget-categories/:categoryId — rename. */
export const PATCH = withAuth<Params>(async ({ request, user, params }) => {
  const categoryId = parseId(params.categoryId, 'Category');
  const { name } = await parseBody(request, categoryBody);
  return ok(await renameCategory(user.id, categoryId, name), 'Category updated');
});

/** DELETE /api/v1/settings/budget-categories/:categoryId — 409 if it has expenses. */
export const DELETE = withAuth<Params>(async ({ user, params }) => {
  const categoryId = parseId(params.categoryId, 'Category');
  await deleteCategory(user.id, categoryId);
  return ok(null, 'Category deleted');
});
