/*
 * Shapes returned by /api/v1. Money is always whole naira (integer).
 * Dates: budget dates are YYYY-MM-DD; timestamps and income/expense dates are ISO strings.
 */

/** The budget an income or expense is linked to. null means normal tracking (no budget). */
export interface BudgetLink {
  id: string;
  uid: string;
  name: string;
}

/** Regular income repeats (salary); one-off income does not. */
export type IncomeFrequency = 'regular' | 'one_off';

export const INCOME_FREQUENCY_LABEL: Record<IncomeFrequency, string> = {
  regular: 'Regular',
  one_off: 'One-off',
};

/** Filters for the income and expense lists. budgetId "none" means entries with no budget. */
export interface EntryFilter {
  month?: string;
  /** YYYY-MM-DD, with `to`: a custom period instead of a month. */
  from?: string;
  to?: string;
  budgetId?: string;
  categoryId?: string;
}

export interface CreateBudgetForm {
  name: string;
  purpose: string;
  startDate: string;
  endDate: string;
}

/** Budget list item (GET /budgets). */
export interface Budget {
  uid: string;
  name: string;
  purpose: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  totalIncome: number;
  totalExpenses: number;
}

/** GET /budgets/:id */
export interface BudgetDetails extends Budget {
  totalAmountLeft: number;
}

/** GET /budgets/:id/stats */
export interface BudgetStats {
  totalIncome: number;
  totalExpense: number;
  amountLeft: number;
}

export interface Income {
  id: string;
  uid: string;
  name: string;
  amount: number;
  /** ISO timestamp at noon UTC of the day received. */
  date: string;
  frequency: IncomeFrequency;
  budget: BudgetLink | null;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetCategory {
  id: string;
  uid: string;
  name: string;
  color: string;
}

export interface Expense {
  id: string;
  uid: string;
  narration: string;
  amount: number;
  date: string;
  category: BudgetCategory;
  budget: BudgetLink | null;
}

export interface CategorySpend {
  uid: string;
  name: string;
  color: string;
  amount: number;
  percentage: number;
}

/** GET /budgets/:id/expense/distribution */
export interface ExpenseDistribution {
  totalExpense: number;
  distributions: CategorySpend[];
}

/** Paginated list wrapper used by GET /budgets, /expenses and /incomes. */
export interface BudgetApiResponse<T> {
  totalRecords: number;
  /** Sum of amounts for the whole filter (GET /expenses and /incomes only). */
  totalAmount?: number;
  pageTotal: number;
  next: object;
  prev: object;
  offset: number;
  limit: number;
  docs: T;
}

/* Used by the hidden Analytics page and the old budget store only. */

export interface BudgetDistributionCategory {
  name: string;
  percentage: number;
  color: string;
}

export interface IPreviousBudget {
  id: string;
  name: string;
  purpose: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  allocations: {
    uid: string;
    budgetCategory: string;
    color: string;
    amount: number;
    percentage: number;
    subAllocations: { uid: string; subCategory: string; amount: number }[];
  }[];
  collaborations: unknown[];
  incomes: { uid: string; name: string; amount: number }[];
}
