import { BsChevronDown } from 'react-icons/bs';
import { Period, formatMonth, periodDates, recentMonths } from './format';

type Props = { period: Period; onChange: (period: Period) => void };

const MONTHS_LISTED = 24;
const CUSTOM = 'custom';

const fieldClass =
  'bg-white border border-gray-200 rounded-xl text-sm text-gray-700 py-2 px-3 focus:outline-none focus:border-primary-400';

/**
 * Pick a month from a dropdown, or "Custom range…" to choose start and end dates.
 * A new range starts as the month that was selected.
 */
export default function PeriodPicker({ period, onChange }: Props) {
  const months = recentMonths(MONTHS_LISTED);
  // Keep an older month in the list if it is the one selected.
  if (period.kind === 'month' && !months.includes(period.month)) months.push(period.month);

  const onSelect = (value: string) => {
    if (value === CUSTOM) {
      onChange({ kind: 'range', ...periodDates(period) });
    } else {
      onChange({ kind: 'month', month: value });
    }
  };

  // Ignore cleared or reversed dates; the min/max on the inputs prevent most of these.
  const onRange = (from: string, to: string) => {
    if (from && to && from <= to) onChange({ kind: 'range', from, to });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="relative block">
        <span className="sr-only">Period</span>
        <select
          value={period.kind === 'month' ? period.month : CUSTOM}
          onChange={(e) => onSelect(e.target.value)}
          className="appearance-none bg-white border border-gray-200 rounded-xl text-base font-medium text-black-800 py-2 pl-3 pr-9 focus:outline-none focus:border-primary-400"
        >
          {months.map((month) => (
            <option key={month} value={month}>
              {formatMonth(month)}
            </option>
          ))}
          <option value={CUSTOM}>Custom range…</option>
        </select>
        <BsChevronDown
          size={12}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
        />
      </label>

      {period.kind === 'range' && (
        <div className="flex items-center gap-2">
          <label>
            <span className="sr-only">From</span>
            <input
              type="date"
              value={period.from}
              max={period.to}
              onChange={(e) => onRange(e.target.value, period.to)}
              className={fieldClass}
            />
          </label>
          <span className="text-sm text-gray-500">to</span>
          <label>
            <span className="sr-only">To</span>
            <input
              type="date"
              value={period.to}
              min={period.from}
              onChange={(e) => onRange(period.from, e.target.value)}
              className={fieldClass}
            />
          </label>
        </div>
      )}
    </div>
  );
}
