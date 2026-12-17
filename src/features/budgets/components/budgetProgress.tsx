import cn from 'classnames';
import { percentOf, spendingStatus } from '@/lib/budget-math';

/** Spending status of a budget, from its income and expenses. */
export function budgetProgress(totalIncome: number, totalExpenses: number) {
  const status = spendingStatus(totalIncome, totalExpenses);
  return {
    status,
    percent: percentOf(totalExpenses, totalIncome),
    left: totalIncome - totalExpenses,
    isOver: status === 'over',
    isNearLimit: status === 'near-limit',
  };
}

/** "Overspent" or "Near limit"; nothing while on track. */
export function BudgetStatusBadge({ totalIncome, totalExpenses }: { totalIncome: number; totalExpenses: number }) {
  const { isOver, isNearLimit } = budgetProgress(totalIncome, totalExpenses);
  if (!isOver && !isNearLimit) return null;
  return (
    <span
      className={cn(
        'text-2xs font-medium rounded-full px-2 py-0.5 whitespace-nowrap',
        isOver ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800',
      )}
    >
      {isOver ? 'Overspent' : 'Near limit'}
    </span>
  );
}

/** Thin bar of how much of the income is spent: purple, amber near the limit, red when over. */
export function BudgetSpendBar({
  totalIncome,
  totalExpenses,
  className,
}: {
  totalIncome: number;
  totalExpenses: number;
  className?: string;
}) {
  const { percent, isOver, isNearLimit } = budgetProgress(totalIncome, totalExpenses);
  // With no income, any spending is over, so show a full red bar.
  const width = totalIncome > 0 ? Math.min(percent, 100) : isOver ? 100 : 0;
  return (
    <div
      className={cn('h-2 rounded-full bg-gray-200 overflow-hidden', className)}
      role="progressbar"
      aria-label="Share of income spent"
      aria-valuenow={Math.round(percent)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          'h-full rounded-full',
          isOver ? 'bg-red-500' : isNearLimit ? 'bg-amber-500' : 'bg-primary-600',
        )}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}
