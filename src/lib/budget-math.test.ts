import { describe, expect, it } from 'vitest';
import {
  budgetPace,
  busiestWeekday,
  MAX_NAIRA,
  NEAR_LIMIT_RATIO,
  budgetTotals,
  clampDate,
  daysBetween,
  dateToIso,
  filterDates,
  isWithinRange,
  monthRange,
  pageMeta,
  percentOf,
  spendingByCategory,
  spendingStatus,
  sumNaira,
  toNaira,
  todayIn,
} from './budget-math';

describe('toNaira', () => {
  it('reads the string Postgres returns for SUM(bigint)', () => {
    expect(toNaira('480000')).toBe(480000);
  });

  it('accepts numbers and bigints', () => {
    expect(toNaira(1500)).toBe(1500);
    expect(toNaira(BigInt(1500))).toBe(1500);
  });

  it('treats null and undefined (no rows) as zero', () => {
    expect(toNaira(null)).toBe(0);
    expect(toNaira(undefined)).toBe(0);
  });

  it('refuses decimals instead of rounding them', () => {
    expect(() => toNaira('1500.50')).toThrow(RangeError);
    expect(() => toNaira(0.5)).toThrow(RangeError);
  });

  it('refuses values too large to hold exactly', () => {
    expect(() => toNaira('9007199254740993')).toThrow(RangeError);
    expect(() => toNaira(Number.MAX_SAFE_INTEGER + 1)).toThrow(RangeError);
  });

  it('refuses text that is not a number', () => {
    expect(() => toNaira('abc')).toThrow(RangeError);
  });
});

describe('sumNaira', () => {
  it('adds whole naira', () => {
    expect(sumNaira([200000, 38500, 41200])).toBe(279700);
  });

  it('is zero for no amounts', () => {
    expect(sumNaira([])).toBe(0);
  });

  it('stays exact at the per-entry maximum', () => {
    expect(sumNaira([MAX_NAIRA, MAX_NAIRA, MAX_NAIRA])).toBe(3 * MAX_NAIRA);
  });

  it('refuses a decimal amount', () => {
    expect(() => sumNaira([100, 0.1])).toThrow(RangeError);
  });
});

describe('budgetTotals', () => {
  it('works out what is left', () => {
    expect(budgetTotals(480000, 442000)).toEqual({
      totalIncome: 480000,
      totalExpense: 442000,
      amountLeft: 38000,
    });
  });

  it('goes negative when overspent', () => {
    expect(budgetTotals(35000, 39500).amountLeft).toBe(-4500);
  });

  it('handles a budget with nothing in it', () => {
    expect(budgetTotals(0, 0)).toEqual({ totalIncome: 0, totalExpense: 0, amountLeft: 0 });
  });

  it('refuses decimal totals', () => {
    expect(() => budgetTotals(100.5, 0)).toThrow(RangeError);
  });
});

describe('percentOf', () => {
  it('rounds to one decimal place', () => {
    expect(percentOf(1, 3)).toBe(33.3);
    expect(percentOf(2, 3)).toBe(66.7);
    expect(percentOf(35000, 50000)).toBe(70);
  });

  it('is zero when the whole is zero, instead of dividing by zero', () => {
    expect(percentOf(500, 0)).toBe(0);
  });

  it('can go above 100 when overspent', () => {
    expect(percentOf(39500, 35000)).toBe(112.9);
  });
});

describe('spendingStatus', () => {
  // With ₦1,000 income the near-limit line is ₦900 (90%).
  const income = 1000;

  it('uses a 90% near-limit threshold', () => {
    expect(NEAR_LIMIT_RATIO).toBe(0.9);
  });

  it('is on track below 90%', () => {
    expect(spendingStatus(income, 0)).toBe('on-track');
    expect(spendingStatus(income, 899)).toBe('on-track');
  });

  it('is near the limit from exactly 90% up to spending all the income', () => {
    expect(spendingStatus(income, 900)).toBe('near-limit');
    expect(spendingStatus(income, 1000)).toBe('near-limit');
  });

  it('is over as soon as spending passes the income', () => {
    expect(spendingStatus(income, 1001)).toBe('over');
  });

  it('matches the demo budget (92% spent) as near the limit', () => {
    expect(spendingStatus(480000, 442000)).toBe('near-limit');
  });

  it('has no limit to compare against when there is no income', () => {
    expect(spendingStatus(0, 0)).toBe('no-income');
  });

  it('counts any spending without income as over', () => {
    expect(spendingStatus(0, 1)).toBe('over');
  });
});

describe('daysBetween', () => {
  it('counts days between two dates', () => {
    expect(daysBetween('2026-11-01', '2026-11-30')).toBe(29);
    expect(daysBetween('2026-11-01', '2026-11-01')).toBe(0);
  });

  it('is not thrown off by daylight saving changes', () => {
    // Spans the end of daylight saving in many regions.
    expect(daysBetween('2026-10-20', '2026-11-10')).toBe(21);
  });
});

describe('isWithinRange (an entry can only be linked to a budget that covers its date)', () => {
  it.each([
    ['2026-12-01', true], // first day
    ['2026-12-15', true],
    ['2026-12-31', true], // last day
    ['2026-11-30', false], // day before
    ['2027-01-01', false], // day after
  ] as const)('%s in 2026-12-01..2026-12-31 is %s', (date, expected) => {
    expect(isWithinRange(date, '2026-12-01', '2026-12-31')).toBe(expected);
  });

  it('works for a one-day budget', () => {
    expect(isWithinRange('2026-12-25', '2026-12-25', '2026-12-25')).toBe(true);
    expect(isWithinRange('2026-12-26', '2026-12-25', '2026-12-25')).toBe(false);
  });

  it('compares across months and years correctly', () => {
    expect(isWithinRange('2027-01-03', '2026-12-20', '2027-01-05')).toBe(true);
    expect(isWithinRange('2026-02-10', '2026-12-20', '2027-01-05')).toBe(false);
  });
});

describe('clampDate', () => {
  it('keeps a date that is already in range', () => {
    expect(clampDate('2026-12-10', '2026-12-01', '2026-12-31')).toBe('2026-12-10');
  });

  it('moves an early date to the start and a late date to the end', () => {
    expect(clampDate('2026-11-20', '2026-12-01', '2026-12-31')).toBe('2026-12-01');
    expect(clampDate('2027-02-01', '2026-12-01', '2026-12-31')).toBe('2026-12-31');
  });
});

describe('filterDates', () => {
  it('covers a whole month', () => {
    expect(filterDates({ month: '2026-02' })).toEqual({ startDate: '2026-02-01', endDate: '2026-02-28' });
  });
  it('covers a from/to range', () => {
    expect(filterDates({ from: '2026-11-20', to: '2026-12-05' })).toEqual({
      startDate: '2026-11-20',
      endDate: '2026-12-05',
    });
  });
  it('is null (all time) without dates', () => {
    expect(filterDates({})).toBeNull();
  });
});

describe('monthRange', () => {
  it.each([
    ['2026-01', '2026-01-31'],
    ['2026-02', '2026-02-28'],
    ['2028-02', '2028-02-29'], // leap year
    ['2026-04', '2026-04-30'],
    ['2026-12', '2026-12-31'],
  ] as const)('%s ends on %s', (month, end) => {
    expect(monthRange(month)).toEqual({ startDate: `${month}-01`, endDate: end });
  });
});

describe('todayIn', () => {
  it('uses the given time zone, not UTC', () => {
    // 23:30 UTC on 31 Dec is already 1 Jan in Lagos (UTC+1).
    const now = new Date('2026-12-31T23:30:00Z');
    expect(todayIn('Africa/Lagos', now)).toBe('2027-01-01');
    expect(todayIn('UTC', now)).toBe('2026-12-31');
  });
});

describe('spendingByCategory', () => {
  const rows = [
    { id: 'transport', name: 'Transport', color: '#06B6D4', amount: 15000 },
    { id: 'food', name: 'Food', color: '#F59E0B', amount: 35000 },
    { id: 'rent', name: 'Rent', color: '#7C3AED', amount: 0 },
  ];

  it('totals the spending and gives each category its share', () => {
    const result = spendingByCategory(rows);
    expect(result.totalExpense).toBe(50000);
    expect(result.distributions).toEqual([
      { uid: 'food', name: 'Food', color: '#F59E0B', amount: 35000, percentage: 70 },
      { uid: 'transport', name: 'Transport', color: '#06B6D4', amount: 15000, percentage: 30 },
    ]);
  });

  it('leaves out categories with no spending', () => {
    expect(spendingByCategory(rows).distributions.map((d) => d.name)).not.toContain('Rent');
  });

  it('orders equal amounts by name so the chart is stable', () => {
    const tied = spendingByCategory([
      { id: 'b', name: 'Utilities', color: '#000000', amount: 100 },
      { id: 'a', name: 'Entertainment', color: '#000000', amount: 100 },
    ]);
    expect(tied.distributions.map((d) => d.name)).toEqual(['Entertainment', 'Utilities']);
  });

  it('handles no expenses', () => {
    expect(spendingByCategory([])).toEqual({ totalExpense: 0, distributions: [] });
  });

  it('does not let rounding push shares far from 100%', () => {
    const thirds = spendingByCategory([
      { id: 'a', name: 'A', color: '#000000', amount: 1 },
      { id: 'b', name: 'B', color: '#000000', amount: 1 },
      { id: 'c', name: 'C', color: '#000000', amount: 1 },
    ]);
    const total = thirds.distributions.reduce((sum, d) => sum + d.percentage, 0);
    expect(total).toBeCloseTo(99.9, 5);
  });
});

describe('pageMeta', () => {
  it('describes the first of several pages', () => {
    expect(pageMeta(25, 1, 10)).toEqual({
      totalRecords: 25,
      pageTotal: 3,
      next: { page: 2, limit: 10 },
      prev: {},
      offset: 0,
      limit: 10,
    });
  });

  it('has no next page on the last page', () => {
    const meta = pageMeta(25, 3, 10);
    expect(meta.next).toEqual({});
    expect(meta.prev).toEqual({ page: 2, limit: 10 });
    expect(meta.offset).toBe(20);
  });

  it('reports one page when there are no records', () => {
    expect(pageMeta(0, 1, 12).pageTotal).toBe(1);
  });
});

describe('dateToIso', () => {
  it('places the date at noon UTC', () => {
    expect(dateToIso('2026-11-03')).toBe('2026-11-03T12:00:00.000Z');
  });

  it('keeps the calendar day from UTC-11 to UTC+11', () => {
    const iso = dateToIso('2026-11-03');
    for (const offsetHours of [-11, -5, 0, 1, 5.5, 11]) {
      const local = new Date(Date.parse(iso) + offsetHours * 3_600_000);
      expect(local.toISOString().slice(0, 10)).toBe('2026-11-03');
    }
  });
});

describe('budgetPace', () => {
  const base = { startDate: '2026-12-01', endDate: '2026-12-31', totalIncome: 200_000, totalExpense: 104_000 };

  it('works out pace, safe per day and the projection mid-period', () => {
    expect(budgetPace({ ...base, today: '2026-12-12' })).toEqual({
      status: 'in-progress',
      daysTotal: 31,
      daysElapsed: 12,
      daysLeft: 20,
      timePercent: 38.7,
      spentPercent: 52,
      dailyAverage: 8667,
      safePerDay: 4800,
      projectedTotal: 268667,
    });
  });

  it('counts the first and last day as in progress', () => {
    expect(budgetPace({ ...base, today: '2026-12-01' })).toMatchObject({ daysElapsed: 1, daysLeft: 31 });
    expect(budgetPace({ ...base, today: '2026-12-31' })).toMatchObject({ daysElapsed: 31, daysLeft: 1, safePerDay: 96_000 });
  });

  it('has no projection before the period starts', () => {
    expect(budgetPace({ ...base, today: '2026-11-20' })).toMatchObject({
      status: 'not-started',
      daysElapsed: 0,
      timePercent: 0,
      projectedTotal: null,
      safePerDay: 3096,
    });
  });

  it('has nothing left to spend per day once the period is over', () => {
    expect(budgetPace({ ...base, today: '2027-01-05' })).toMatchObject({
      status: 'finished',
      daysLeft: 0,
      timePercent: 100,
      safePerDay: null,
      projectedTotal: 104_000,
    });
  });

  it('never suggests a negative daily amount when overspent', () => {
    expect(budgetPace({ ...base, totalExpense: 250_000, today: '2026-12-12' }).safePerDay).toBe(0);
  });
});

describe('busiestWeekday', () => {
  it('picks the weekday with the most spending', () => {
    expect(
      busiestWeekday([
        { date: '2026-12-05', amount: 3000 }, // Saturday
        { date: '2026-12-07', amount: 4000 }, // Monday
        { date: '2026-12-12', amount: 2000 }, // Saturday
      ]),
    ).toEqual({ day: 'Saturday', amount: 5000 });
  });

  it('returns null when there is only one weekday to look at', () => {
    expect(busiestWeekday([{ date: '2026-12-05', amount: 3000 }])).toBeNull();
    expect(busiestWeekday([])).toBeNull();
  });
});
