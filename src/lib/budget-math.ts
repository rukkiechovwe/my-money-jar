export const MAX_NAIRA = 1_000_000_000_000;

export const NEAR_LIMIT_RATIO = 0.9;

export type SpendingStatus = "no-income" | "on-track" | "near-limit" | "over";

export interface BudgetTotals {
  totalIncome: number;
  totalExpense: number;
  amountLeft: number;
}

export function toNaira(
  value: string | number | bigint | null | undefined,
): number {
  if (value === null || value === undefined) return 0;
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isSafeInteger(n)) {
    throw new RangeError(
      `Amount is not a safe whole number of naira: ${String(value)}`,
    );
  }
  return n;
}

export function sumNaira(amounts: readonly number[]): number {
  return amounts.reduce((total, amount) => toNaira(total + toNaira(amount)), 0);
}

export function budgetTotals(
  totalIncome: number,
  totalExpense: number,
): BudgetTotals {
  const income = toNaira(totalIncome);
  const expense = toNaira(totalExpense);
  return {
    totalIncome: income,
    totalExpense: expense,
    amountLeft: income - expense,
  };
}

export function percentOf(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.round((part / whole) * 1000) / 10;
}

export function spendingStatus(
  totalIncome: number,
  totalExpense: number,
): SpendingStatus {
  if (totalIncome <= 0) return totalExpense > 0 ? "over" : "no-income";
  if (totalExpense > totalIncome) return "over";
  if (totalExpense >= totalIncome * NEAR_LIMIT_RATIO) return "near-limit";
  return "on-track";
}

export function daysBetween(startDate: string, endDate: string): number {
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000);
}

export function isWithinRange(
  date: string,
  startDate: string,
  endDate: string,
): boolean {
  return date >= startDate && date <= endDate;
}

export function clampDate(
  date: string,
  startDate: string,
  endDate: string,
): string {
  if (date < startDate) return startDate;
  if (date > endDate) return endDate;
  return date;
}

export function monthRange(month: string): {
  startDate: string;
  endDate: string;
} {
  const [year, monthNumber] = month.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  return {
    startDate: `${month}-01`,
    endDate: `${month}-${String(lastDay).padStart(2, "0")}`,
  };
}

export function filterDates(filter: {
  month?: string;
  from?: string;
  to?: string;
}): { startDate: string; endDate: string } | null {
  if (filter.month) return monthRange(filter.month);
  if (filter.from && filter.to)
    return { startDate: filter.from, endDate: filter.to };
  return null;
}

export function todayIn(
  timeZone = "Africa/Lagos",
  now: Date = new Date(),
): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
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

export type PaceStatus = "not-started" | "in-progress" | "finished";

export interface BudgetPace {
  status: PaceStatus;
  daysTotal: number;
  daysElapsed: number;
  daysLeft: number;
  timePercent: number;
  spentPercent: number;
  dailyAverage: number;
  safePerDay: number | null;
  projectedTotal: number | null;
}

export function budgetPace(input: {
  startDate: string;
  endDate: string;
  today: string;
  totalIncome: number;
  totalExpense: number;
}): BudgetPace {
  const { startDate, endDate, today, totalIncome, totalExpense } = input;
  const daysTotal = Math.max(1, daysBetween(startDate, endDate) + 1);
  const left = totalIncome - totalExpense;
  const spentPercent = percentOf(totalExpense, totalIncome);

  if (today < startDate) {
    return {
      status: "not-started",
      daysTotal,
      daysElapsed: 0,
      daysLeft: daysTotal,
      timePercent: 0,
      spentPercent,
      dailyAverage: 0,
      safePerDay: Math.max(0, Math.floor(left / daysTotal)),
      projectedTotal: null,
    };
  }
  if (today > endDate) {
    return {
      status: "finished",
      daysTotal,
      daysElapsed: daysTotal,
      daysLeft: 0,
      timePercent: 100,
      spentPercent,
      dailyAverage: Math.round(totalExpense / daysTotal),
      safePerDay: null,
      projectedTotal: totalExpense,
    };
  }
  const daysElapsed = daysBetween(startDate, today) + 1;
  const daysLeft = daysTotal - daysElapsed + 1;
  return {
    status: "in-progress",
    daysTotal,
    daysElapsed,
    daysLeft,
    timePercent: percentOf(daysElapsed, daysTotal),
    spentPercent,
    dailyAverage: Math.round(totalExpense / daysElapsed),
    safePerDay: Math.max(0, Math.floor(left / daysLeft)),
    projectedTotal: Math.round((totalExpense / daysElapsed) * daysTotal),
  };
}

export const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export function busiestWeekday(
  daily: readonly { date: string; amount: number }[],
): { day: (typeof WEEKDAYS)[number]; amount: number } | null {
  const totals = new Map<number, number>();
  for (const { date, amount } of daily) {
    if (amount <= 0) continue;
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    totals.set(weekday, (totals.get(weekday) ?? 0) + amount);
  }
  if (totals.size < 2) return null;
  const [weekday, amount] = Array.from(totals.entries()).sort(
    (a, b) => b[1] - a[1] || a[0] - b[0],
  )[0];
  return { day: WEEKDAYS[weekday], amount };
}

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

export const dateToIso = (date: string) => `${date}T12:00:00.000Z`;
