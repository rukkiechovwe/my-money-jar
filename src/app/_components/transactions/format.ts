import { format } from 'date-fns';

/** ₦12,500 */
export const formatNaira = (amount: number) => `₦${amount.toLocaleString('en-NG')}`;

/** "Dec 3, 2026" from an API date (ISO timestamp at noon UTC). */
export const formatEntryDate = (iso: string) => format(new Date(iso), 'MMM d, yyyy');

/** YYYY-MM-DD from an API date, for date inputs. */
export const entryDateValue = (iso: string) => iso.slice(0, 10);

/** Today's date (YYYY-MM-DD) on this device. */
export const localToday = () => format(new Date(), 'yyyy-MM-dd');

/** "Dec 3, 2026" from a YYYY-MM-DD date. */
export const formatPlainDate = (date: string) => format(new Date(`${date}T12:00:00`), 'MMM d, yyyy');

/** This month as YYYY-MM on this device. */
export const currentMonth = () => format(new Date(), 'yyyy-MM');

/** "December 2026" from YYYY-MM. */
export const formatMonth = (month: string) => format(new Date(`${month}-01T12:00:00`), 'MMMM yyyy');

/** The month before or after a YYYY-MM month. */
export const shiftMonth = (month: string, by: number) => {
  const [year, monthNumber] = month.split('-').map(Number);
  return format(new Date(year, monthNumber - 1 + by, 1), 'yyyy-MM');
};

/** A whole month, or a custom from/to range (YYYY-MM-DD, both included). */
export type Period = { kind: 'month'; month: string } | { kind: 'range'; from: string; to: string };

export const thisMonthPeriod = (): Period => ({ kind: 'month', month: currentMonth() });

/** The API filter for a period. */
export const periodFilter = (period: Period) =>
  period.kind === 'month' ? { month: period.month } : { from: period.from, to: period.to };

/** First and last day of a period. */
export const periodDates = (period: Period) => {
  if (period.kind === 'range') return { from: period.from, to: period.to };
  const [year, monthNumber] = period.month.split('-').map(Number);
  return {
    from: `${period.month}-01`,
    to: format(new Date(year, monthNumber, 0), 'yyyy-MM-dd'),
  };
};

/** "December 2026" or "Nov 20, 2026 – Dec 5, 2026". */
export const formatPeriod = (period: Period) =>
  period.kind === 'month'
    ? formatMonth(period.month)
    : `${formatPlainDate(period.from)} – ${formatPlainDate(period.to)}`;

/** Date for a new entry: today if it falls in the period, otherwise the period's first day. */
export const defaultEntryDateFor = (period: Period) => {
  const today = localToday();
  const { from, to } = periodDates(period);
  return today >= from && today <= to ? today : from;
};

/** This month and the months before it, newest first (YYYY-MM). */
export const recentMonths = (count: number) =>
  Array.from({ length: count }, (_, i) => shiftMonth(currentMonth(), -i));
