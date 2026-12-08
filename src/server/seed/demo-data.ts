/*
 * Demo data for the seed script. All names, places and amounts are invented.
 *
 * Dates are worked out from "today" so the demo always looks current:
 * - a 30-day household budget ending today, about 92% spent,
 *   with Entertainment slightly over what you'd expect, and
 * - a trip budget that started a week ago and ends in 9 days, and
 * - a few everyday entries that are not in any budget (normal tracking).
 * No expense is ever dated in the future.
 */

export type DemoCategory = 'Food' | 'Transport' | 'Rent' | 'Utilities' | 'Entertainment';

export type DemoFrequency = 'regular' | 'one_off';

export interface DemoIncome {
  name: string;
  amount: number;
  frequency: DemoFrequency;
  date: string;
}

export interface DemoExpense {
  narration: string;
  amount: number;
  category: DemoCategory;
  date: string;
}

export interface DemoBudget {
  key: 'household' | 'trip';
  name: string;
  purpose: string;
  startDate: string;
  endDate: string;
  incomes: DemoIncome[];
  expenses: DemoExpense[];
}

const DAY = 86_400_000;
const toDate = (time: number) => new Date(time).toISOString().slice(0, 10);

/** Builds the demo budgets relative to `today` (a YYYY-MM-DD date). */
export function buildDemoBudgets(today: string): DemoBudget[] {
  const todayMs = Date.parse(`${today}T00:00:00Z`);
  const householdStart = todayMs - 29 * DAY;
  const tripStart = todayMs - 7 * DAY;
  const onDay = (start: number, offset: number) => toDate(start + offset * DAY);

  return [
    {
      key: 'household',
      name: 'Household budget',
      purpose: 'Everyday spending for the month',
      startDate: toDate(householdStart),
      endDate: today,
      incomes: [
        { name: 'Salary', amount: 420_000, frequency: 'regular', date: onDay(householdStart, 0) },
        { name: 'Freelance project', amount: 60_000, frequency: 'one_off', date: onDay(householdStart, 10) },
      ],
      // Total ₦442,000 of ₦480,000 income: 92%, so the budget shows "Near limit".
      expenses: [
        { narration: 'Monthly rent', amount: 200_000, category: 'Rent', date: onDay(householdStart, 0) },
        { narration: 'Streaming subscription', amount: 7_500, category: 'Entertainment', date: onDay(householdStart, 1) },
        { narration: 'Weekly groceries', amount: 38_500, category: 'Food', date: onDay(householdStart, 2) },
        { narration: 'Fuel', amount: 28_000, category: 'Transport', date: onDay(householdStart, 4) },
        { narration: 'Electricity token', amount: 30_000, category: 'Utilities', date: onDay(householdStart, 6) },
        { narration: 'Internet bill', amount: 18_500, category: 'Utilities', date: onDay(householdStart, 9) },
        { narration: 'Groceries top-up', amount: 41_200, category: 'Food', date: onDay(householdStart, 13) },
        { narration: 'Ride-hailing trips', amount: 21_500, category: 'Transport', date: onDay(householdStart, 17) },
        { narration: 'Concert tickets', amount: 32_000, category: 'Entertainment', date: onDay(householdStart, 20) },
        { narration: 'Dinner out', amount: 24_800, category: 'Food', date: onDay(householdStart, 21) },
      ],
    },
    {
      key: 'trip',
      name: 'Holiday trip',
      purpose: 'Short trip with friends',
      startDate: toDate(tripStart),
      endDate: toDate(todayMs + 9 * DAY),
      incomes: [
        { name: 'Holiday savings', amount: 150_000, frequency: 'one_off', date: onDay(tripStart, 0) },
      ],
      expenses: [
        { narration: 'Bus tickets deposit', amount: 25_000, category: 'Transport', date: onDay(tripStart, 1) },
        { narration: 'Museum passes', amount: 6_000, category: 'Entertainment', date: onDay(tripStart, 3) },
      ],
    },
  ];
}

/** Everyday income and expenses that are not in any budget, all in the last week. */
export function buildDemoEntries(today: string): { incomes: DemoIncome[]; expenses: DemoExpense[] } {
  const todayMs = Date.parse(`${today}T00:00:00Z`);
  const daysAgo = (days: number) => toDate(todayMs - days * DAY);
  return {
    incomes: [{ name: 'Sold old phone', amount: 25_000, frequency: 'one_off', date: daysAgo(3) }],
    expenses: [
      { narration: 'Lunch with a friend', amount: 6_500, category: 'Food', date: daysAgo(1) },
      { narration: 'Taxi to the airport', amount: 12_000, category: 'Transport', date: daysAgo(2) },
      { narration: 'Phone airtime', amount: 5_000, category: 'Utilities', date: daysAgo(5) },
    ],
  };
}
