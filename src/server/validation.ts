import { z } from 'zod';
import { MAX_NAIRA } from '@/lib/budget-math';

/*
 * Zod schemas for every request body, query string and path parameter.
 * Unknown body fields are dropped (Zod's default), so a client can never set
 * columns such as user_id or created_at.
 */

/** Whole naira: a positive integer up to ₦1 trillion. Decimals, strings and 0 are rejected. */
export const nairaAmount = z
  .number({ error: 'Amount must be a number' })
  .int('Amount must be whole naira. Decimals are not allowed.')
  .positive('Amount must be greater than 0')
  .max(MAX_NAIRA, 'Amount is too large');

/** A real calendar date written as YYYY-MM-DD. */
export const isoDate = z
  .string({ error: 'Date is required' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the date format YYYY-MM-DD')
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, 'That date does not exist');

const text = (field: string, max: number) =>
  z
    .string({ error: `${field} is required` })
    .trim()
    .min(1, `${field} is required`)
    .max(max, `${field} must be ${max} characters or fewer`);

/** Path ids are UUIDs. Anything else can't exist, so routes answer 404 for it. */
export const idParam = z.uuid();

/* ----------------------------- budgets ----------------------------- */

const budgetFields = {
  name: text('Name', 100),
  purpose: z.string().trim().max(255, 'Purpose must be 255 characters or fewer').default(''),
  startDate: isoDate,
  endDate: isoDate,
};

const endNotBeforeStart = (b: { startDate?: string; endDate?: string }) =>
  !b.startDate || !b.endDate || b.endDate >= b.startDate;
const endBeforeStartIssue = { message: 'End date cannot be before the start date', path: ['endDate'] };

export const createBudgetBody = z.object(budgetFields).refine(endNotBeforeStart, endBeforeStartIssue);

export const updateBudgetBody = z
  .object({
    name: budgetFields.name.optional(),
    purpose: z.string().trim().max(255, 'Purpose must be 255 characters or fewer').optional(),
    startDate: isoDate.optional(),
    endDate: isoDate.optional(),
  })
  .refine((b) => Object.values(b).some((v) => v !== undefined), 'Nothing to update')
  .refine(endNotBeforeStart, endBeforeStartIssue);

export const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});

/** DELETE /budgets/:id?keepEntries=true|false. Keeping is the default, as nothing is lost. */
export const deleteBudgetQuery = z.object({
  keepEntries: z
    .enum(['true', 'false'], { error: 'keepEntries must be true or false' })
    .default('true')
    .transform((value) => value === 'true'),
});

/* ------------------------ shared by income and expenses ------------------------ */

/** A month written as YYYY-MM. */
export const month = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use the month format YYYY-MM');

/** Optional budget link in a body: a budget id, or null for no budget. */
const budgetLink = z.uuid('Select a valid budget').nullable().optional();

/** Filters for the income and expense lists, totals and chart. */
const entryFilters = {
  month: month.optional(),
  /** A custom period instead of a month: both dates, YYYY-MM-DD, both included. */
  from: isoDate.optional(),
  to: isoDate.optional(),
  /** A budget id, or "none" for entries that are not in any budget. */
  budgetId: z.union([z.literal('none'), z.uuid()], { error: 'budgetId must be a budget id or "none"' }).optional(),
};
const expenseFilters = {
  ...entryFilters,
  categoryId: z.uuid('categoryId must be a category id').optional(),
};

/** A filter has a month, a from/to pair, or neither (all time). */
const checkPeriod = (q: { month?: string; from?: string; to?: string }, ctx: z.RefinementCtx) => {
  if (q.month && (q.from || q.to)) {
    ctx.addIssue({ code: 'custom', message: 'Use either month or from/to, not both', path: ['month'] });
  } else if (!q.from !== !q.to) {
    ctx.addIssue({ code: 'custom', message: 'Send both from and to', path: [q.from ? 'to' : 'from'] });
  } else if (q.from && q.to && q.to < q.from) {
    ctx.addIssue({ code: 'custom', message: 'to cannot be before from', path: ['to'] });
  }
};

export const summaryQuery = z.object(entryFilters).superRefine(checkPeriod);
export const incomeListQuery = listQuery.extend(entryFilters).superRefine(checkPeriod);
export const expenseFilterQuery = z.object(expenseFilters).superRefine(checkPeriod);
export const expenseListQuery = listQuery.extend(expenseFilters).superRefine(checkPeriod);

const hasAnyField = (body: Record<string, unknown>) => Object.values(body).some((v) => v !== undefined);

/* ----------------------------- incomes ----------------------------- */

export const incomeFrequency = z.enum(['regular', 'one_off'], {
  error: 'Income type must be regular or one-off',
});

const incomeFields = {
  name: text('Income name', 100),
  amount: nairaAmount,
  date: isoDate,
  frequency: incomeFrequency.default('regular'),
};

/** POST /incomes */
export const createIncomeBody = z.object({ ...incomeFields, budgetId: budgetLink });

/** POST /budgets/:id/incomes. Without a date, the server uses today (moved into the budget's dates). */
export const createBudgetIncomeBody = z.object({ ...incomeFields, date: isoDate.optional() });

const incomeUpdateFields = {
  name: incomeFields.name.optional(),
  amount: nairaAmount.optional(),
  date: isoDate.optional(),
  frequency: incomeFrequency.optional(),
};

/** PATCH /incomes/:id. `budgetId: null` takes the income out of its budget. */
export const updateIncomeBody = z
  .object({ ...incomeUpdateFields, budgetId: budgetLink })
  .refine(hasAnyField, 'Nothing to update');

/** PUT /budgets/:id/incomes/:incomeId. The budget link is changed through PATCH /incomes/:id. */
export const updateBudgetIncomeBody = z.object(incomeUpdateFields).refine(hasAnyField, 'Nothing to update');

/* ----------------------------- expenses ---------------------------- */

const expenseFields = {
  narration: text('Expense name', 120),
  amount: nairaAmount,
  date: isoDate,
};

/** POST /budgets/:id/categories/:categoryId/expenses */
export const createExpenseBody = z.object(expenseFields);

/** POST /expenses */
export const createStandaloneExpenseBody = z.object({
  ...expenseFields,
  categoryId: z.uuid('Select a valid category'),
  budgetId: budgetLink,
});

const expenseUpdateFields = {
  narration: expenseFields.narration.optional(),
  amount: nairaAmount.optional(),
  date: isoDate.optional(),
  categoryId: z.uuid('Select a valid category').optional(),
};

/** PATCH /expenses/:id. `budgetId: null` takes the expense out of its budget. */
export const updateStandaloneExpenseBody = z
  .object({ ...expenseUpdateFields, budgetId: budgetLink })
  .refine(hasAnyField, 'Nothing to update');

/** PATCH /budgets/:id/expenses/:expenseId */
export const updateExpenseBody = z.object(expenseUpdateFields).refine(hasAnyField, 'Nothing to update');

/* ---------------------------- categories --------------------------- */

export const categoryBody = z.object({
  name: text('Category name', 50),
});
