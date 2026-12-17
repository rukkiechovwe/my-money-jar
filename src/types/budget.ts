export interface BudgetLink {
  id: string;
  uid: string;
  name: string;
}

export type IncomeFrequency = "regular" | "one_off";

export const INCOME_FREQUENCY_LABEL: Record<IncomeFrequency, string> = {
  regular: "Regular",
  one_off: "One-off",
};

export interface EntryFilter {
  month?: string;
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

export interface BudgetDetails extends Budget {
  totalAmountLeft: number;
}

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

export interface ExpenseDistribution {
  totalExpense: number;
  distributions: CategorySpend[];
}

export interface BudgetApiResponse<T> {
  totalRecords: number;
  totalAmount?: number;
  pageTotal: number;
  next: object;
  prev: object;
  offset: number;
  limit: number;
  docs: T;
}

export interface BudgetDistributionCategory {
  name: string;
  percentage: number;
  color: string;
}

export interface BudgetInsights extends BudgetStats {
  startDate: string;
  endDate: string;
  today: string;
  status: "not-started" | "in-progress" | "finished";
  daysTotal: number;
  daysElapsed: number;
  daysLeft: number;
  timePercent: number;
  spentPercent: number;
  dailyAverage: number;
  safePerDay: number | null;
  projectedTotal: number | null;
  daily: { date: string; amount: number }[];
  busiestWeekday: { day: string; amount: number } | null;
  topExpenses: {
    id: string;
    narration: string;
    amount: number;
    date: string;
    category: { id: string; uid: string; name: string; color: string };
  }[];
}
