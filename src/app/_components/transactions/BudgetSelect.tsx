import { BsChevronDown } from 'react-icons/bs';
import { isWithinRange } from '@/lib/budget-math';
import { Budget } from '@/app/types/budget';
import { formatPlainDate } from './format';

type Props = {
  /** Selected budget id, or "" for no budget. */
  value: string;
  onChange: (budgetId: string) => void;
  /** The entry's date (YYYY-MM-DD). Only budgets covering it can be picked. */
  date: string;
  budgets: Budget[];
  isLoading?: boolean;
};

/** The message to show when the selected budget does not cover the date, otherwise null. */
export function budgetDateProblem(budgetId: string, date: string, budgets: Budget[]): string | null {
  const budget = budgets.find((b) => b.uid === budgetId);
  if (!budget || !date || isWithinRange(date, budget.startDate, budget.endDate)) return null;
  return `"${budget.name}" runs from ${formatPlainDate(budget.startDate)} to ${formatPlainDate(budget.endDate)}. Pick a date in that range or choose No budget.`;
}

/**
 * Budget field for the income and expense forms. Lists the budgets whose dates
 * include the entry's date, plus "No budget".
 */
export default function BudgetSelect({ value, onChange, date, budgets, isLoading }: Props) {
  const available = budgets.filter(
    (b) => !date || isWithinRange(date, b.startDate, b.endDate) || b.uid === value,
  );
  const problem = budgetDateProblem(value, date, budgets);

  return (
    <div className="relative w-full">
      <label htmlFor="budgetId" className="absolute top-4 left-4 text-xs text-gray-500">
        Budget
      </label>
      <select
        id="budgetId"
        name="budgetId"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={isLoading}
        className="appearance-none bg-gray-100 text-gray-600 text-sm sm:text-base border outline-primary-600 h-[73px] w-full px-4 rounded-[20px] pt-5 pb-0 pr-10"
      >
        <option value="">No budget</option>
        {available.map((b) => (
          <option key={b.uid} value={b.uid}>
            {b.name}
          </option>
        ))}
      </select>
      <BsChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-500" />
      {problem ? (
        <p className="text-xs text-red-500 mt-1">{problem}</p>
      ) : (
        !isLoading &&
        available.length === 0 && (
          <p className="text-xs text-gray-500 mt-1">No budget covers this date.</p>
        )
      )}
    </div>
  );
}
