/*
 * Budget calculations shared by the API and the UI.
 *
 * Pure functions only: no database, no React, no dates from the clock.
 * Money is always whole naira as an integer. These functions never produce
 * fractional naira; only percentages have decimals.
 */

/** Largest single amount accepted: ₦1 trillion. */
export const MAX_NAIRA = 1_000_000_000_000;

/** Share of income spent at which a budget counts as "near its limit". */
export const NEAR_LIMIT_RATIO = 0.9;

export type SpendingStatus = 'no-income' | 'on-track' | 'near-limit' | 'over';

export interface BudgetTotals {
  totalIncome: number;
  totalExpense: number;
  amountLeft: number;
}

/**
 * Converts a database sum to a whole-naira number. Postgres returns SUM(bigint)
 * as a string; this refuses anything that is not a safe integer instead of
 * silently losing precision.
 */
export function toNaira(value: string | number | bigint | null | undefined): number {
  if (value === null || value === undefined) return 0;
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isSafeInteger(n)) {
    throw new RangeError(`Amount is not a safe whole number of naira: ${String(value)}`);
  }
  return n;
}

/** Adds whole-naira amounts. */
export function sumNaira(amounts: readonly number[]): number {
  return amounts.reduce((total, amount) => toNaira(total + toNaira(amount)), 0);
}

/** Income, spending and what is left (negative when overspent). */
export function budgetTotals(totalIncome: number, totalExpense: number): BudgetTotals {
  const income = toNaira(totalIncome);
  const expense = toNaira(totalExpense);
  return { totalIncome: income, totalExpense: expense, amountLeft: income - expense };
}

/** Percentage of `whole` that `part` is, rounded to one decimal place. 0 when `whole` is 0. */
export function percentOf(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.round((part / whole) * 1000) / 10;
}

/**
 * Whether spending is within the budget's income.
 * - `over`: spent more than the income
 * - `near-limit`: spent 90% or more of the income
 * - `on-track`: less than 90%
 * - `no-income`: no income recorded yet, so there is no limit to compare against
 */
export function spendingStatus(totalIncome: number, totalExpense: number): SpendingStatus {
  if (totalIncome <= 0) return totalExpense > 0 ? 'over' : 'no-income';
  if (totalExpense > totalIncome) return 'over';
  if (totalExpense >= totalIncome * NEAR_LIMIT_RATIO) return 'near-limit';
  return 'on-track';
}

/** Number of days between two YYYY-MM-DD dates (end minus start). */
export function daysBetween(startDate: string, endDate: string): number {
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000);
}

/** True when a YYYY-MM-DD date falls within a budget's dates (both ends included). */
export function isWithinRange(date: string, startDate: string, endDate: string): boolean {
  return date >= startDate && date <= endDate;
}

/** Moves a YYYY-MM-DD date into a range: before it becomes the start, after it the end. */
export function clampDate(date: string, startDate: string, endDate: string): string {
  if (date < startDate) return startDate;
  if (date > endDate) return endDate;
  return date;
}

/** First and last day of a month written as YYYY-MM. */
export function monthRange(month: string): { startDate: string; endDate: string } {
  const [year, monthNumber] = month.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  return {
    startDate: `${month}-01`,
    endDate: `${month}-${String(lastDay).padStart(2, '0')}`,
  };
}

/**
 * The dates a filter covers: a whole month, a from/to range, or null for all time.
 * Validation makes sure month and from/to are not sent together.
 */
export function filterDates(filter: {
  month?: string;
  from?: string;
  to?: string;
}): { startDate: string; endDate: string } | null {
  if (filter.month) return monthRange(filter.month);
  if (filter.from && filter.to) return { startDate: filter.from, endDate: filter.to };
  return null;
}

/** Today's date (YYYY-MM-DD) in a time zone. The app's default is Lagos. */
export function todayIn(timeZone = 'Africa/Lagos', now: Date = new Date()): string {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export interface CategorySpendInput {
  id: string;
  name: string;
  color: string;
  amount: number;
}

export interface CategorySpend {
  uid: string;
  name: string;
  color: string;
  amount: number;
  percentage: number;
}

/**
 * Spending per category, largest first, with each category's share of the total.
 * Categories with no spending are left out.
 */
export function spendingByCategory(rows: readonly CategorySpendInput[]): {
  totalExpense: number;
  distributions: CategorySpend[];
} {
  const spent = rows.filter((row) => row.amount > 0);
  const totalExpense = sumNaira(spent.map((row) => row.amount));
  const distributions = spent
    .map((row) => ({
      uid: row.id,
      name: row.name,
      color: row.color,
      amount: row.amount,
      percentage: percentOf(row.amount, totalExpense),
    }))
    .sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name));
  return { totalExpense, distributions };
}

/** Pagination details in the shape the frontend reads. */
export function pageMeta(totalRecords: number, page: number, limit: number) {
  return {
    totalRecords,
    pageTotal: Math.max(1, Math.ceil(totalRecords / limit)),
    next: page * limit < totalRecords ? { page: page + 1, limit } : {},
    prev: page > 1 ? { page: page - 1, limit } : {},
    offset: (page - 1) * limit,
    limit,
  };
}

/**
 * Expense and income dates are stored as plain dates. The API returns them as
 * noon UTC so they show on the same calendar day in almost every time zone.
 */
export const dateToIso = (date: string) => `${date}T12:00:00.000Z`;
