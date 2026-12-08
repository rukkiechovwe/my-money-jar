import { and, asc, count, eq } from 'drizzle-orm';
import { getDb } from '../db';
import { categories } from '../db/schema';
import { CATEGORY_PALETTE } from '../default-categories';
import { HttpError, notFound } from '../http';
import {
  PG_FOREIGN_KEY_VIOLATION,
  PG_RESTRICT_VIOLATION,
  PG_UNIQUE_VIOLATION,
  pgErrorCode,
} from './shared';

type CategoryRow = typeof categories.$inferSelect;

/** Response shape. `id` and `uid` are the same value; the UI uses both. */
export const categoryView = (c: Pick<CategoryRow, 'id' | 'name' | 'color'>) => ({
  id: c.id,
  uid: c.id,
  name: c.name,
  color: c.color,
});

const duplicateName = (name: string) =>
  new HttpError(409, `You already have a category called "${name}"`);

export async function listCategories(userId: string) {
  const rows = await getDb()
    .select()
    .from(categories)
    .where(eq(categories.userId, userId))
    .orderBy(asc(categories.createdAt), asc(categories.name));
  return rows.map(categoryView);
}

/** The category if it belongs to this user, otherwise a 404. */
export async function getOwnedCategory(userId: string, categoryId: string) {
  const [row] = await getDb()
    .select()
    .from(categories)
    .where(and(eq(categories.id, categoryId), eq(categories.userId, userId)))
    .limit(1);
  if (!row) throw notFound('Category');
  return row;
}

export async function createCategory(userId: string, name: string) {
  const db = getDb();
  const [{ value: existing }] = await db
    .select({ value: count() })
    .from(categories)
    .where(eq(categories.userId, userId));
  const color = CATEGORY_PALETTE[existing % CATEGORY_PALETTE.length];
  try {
    const [row] = await db.insert(categories).values({ userId, name, color }).returning();
    return categoryView(row);
  } catch (error) {
    if (pgErrorCode(error) === PG_UNIQUE_VIOLATION) throw duplicateName(name);
    throw error;
  }
}

export async function renameCategory(userId: string, categoryId: string, name: string) {
  try {
    const [row] = await getDb()
      .update(categories)
      .set({ name })
      .where(and(eq(categories.id, categoryId), eq(categories.userId, userId)))
      .returning();
    if (!row) throw notFound('Category');
    return categoryView(row);
  } catch (error) {
    if (pgErrorCode(error) === PG_UNIQUE_VIOLATION) throw duplicateName(name);
    throw error;
  }
}

export async function deleteCategory(userId: string, categoryId: string) {
  try {
    const deleted = await getDb()
      .delete(categories)
      .where(and(eq(categories.id, categoryId), eq(categories.userId, userId)))
      .returning({ id: categories.id });
    if (deleted.length === 0) throw notFound('Category');
  } catch (error) {
    // The expenses foreign key is ON DELETE RESTRICT. Postgres 18 reports that as
    // 23001; older versions (and PGlite) report 23503.
    const code = pgErrorCode(error);
    if (code === PG_RESTRICT_VIOLATION || code === PG_FOREIGN_KEY_VIOLATION) {
      throw new HttpError(409, 'This category has expenses, so it cannot be deleted');
    }
    throw error;
  }
}
