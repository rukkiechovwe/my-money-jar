import { format } from "date-fns";

export const formatNaira = (amount: number) =>
  `₦${amount.toLocaleString("en-NG")}`;

export const formatEntryDate = (iso: string) =>
  format(new Date(iso), "MMM d, yyyy");

export const entryDateValue = (iso: string) => iso.slice(0, 10);

export const localToday = () => format(new Date(), "yyyy-MM-dd");

export const formatPlainDate = (date: string) =>
  format(new Date(`${date}T12:00:00`), "MMM d, yyyy");

export const currentMonth = () => format(new Date(), "yyyy-MM");

export const formatMonth = (month: string) =>
  format(new Date(`${month}-01T12:00:00`), "MMMM yyyy");

export const shiftMonth = (month: string, by: number) => {
  const [year, monthNumber] = month.split("-").map(Number);
  return format(new Date(year, monthNumber - 1 + by, 1), "yyyy-MM");
};

export type Period =
  | { kind: "month"; month: string }
  | { kind: "range"; from: string; to: string };

export const thisMonthPeriod = (): Period => ({
  kind: "month",
  month: currentMonth(),
});

export const periodFilter = (period: Period) =>
  period.kind === "month"
    ? { month: period.month }
    : { from: period.from, to: period.to };

export const periodDates = (period: Period) => {
  if (period.kind === "range") return { from: period.from, to: period.to };
  const [year, monthNumber] = period.month.split("-").map(Number);
  return {
    from: `${period.month}-01`,
    to: format(new Date(year, monthNumber, 0), "yyyy-MM-dd"),
  };
};

export const defaultEntryDateFor = (period: Period) => {
  const today = localToday();
  const { from, to } = periodDates(period);
  return today >= from && today <= to ? today : from;
};

export const shiftDay = (day: string, by: number) => {
  const date = new Date(`${day}T12:00:00`);
  date.setDate(date.getDate() + by);
  return format(date, "yyyy-MM-dd");
};

export const monthsBetween = (from: string, to: string) => {
  const months: string[] = [];
  for (
    let month = from.slice(0, 7);
    month <= to.slice(0, 7);
    month = shiftMonth(month, 1)
  ) {
    months.push(month);
  }
  return months;
};

export const formatPeriod = (period: Period) => {
  if (period.kind === "month") return formatMonth(period.month);
  const { from, to } = period;
  const whole = periodDates({ kind: "month", month: from.slice(0, 7) });
  if (whole.from === from && whole.to === to)
    return formatMonth(from.slice(0, 7));
  const day = (d: string, pattern: string) =>
    format(new Date(`${d}T12:00:00`), pattern);
  if (from === to) return day(from, "MMM d, yyyy");
  if (from.slice(0, 4) !== to.slice(0, 4))
    return `${day(from, "MMM d, yyyy")} – ${day(to, "MMM d, yyyy")}`;
  if (from.slice(0, 7) === to.slice(0, 7))
    return `${day(from, "MMM d")} – ${day(to, "d, yyyy")}`;
  return `${day(from, "MMM d")} – ${day(to, "MMM d, yyyy")}`;
};

/** A start and end date as one short label, e.g. "Dec 6 – 12, 2026" or "December 2026". */
export const formatDateRange = (from: string, to: string) =>
  formatPeriod({ kind: "range", from, to });

export const samePeriod = (a: Period, b: Period) => {
  const x = periodDates(a);
  const y = periodDates(b);
  return x.from === y.from && x.to === y.to;
};
