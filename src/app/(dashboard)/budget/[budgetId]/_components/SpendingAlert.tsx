import cn from 'classnames';
import { spendingStatus } from '@/lib/budget-math';

type Props = { income: number; spent: number };

/** Warns when spending is close to (90%+) or over the budget's income. */
export default function SpendingAlert({ income, spent }: Props) {
  const status = spendingStatus(income, spent);
  if (status !== 'over' && status !== 'near-limit') return null;

  const isOver = status === 'over';
  const usedPercent = income > 0 ? Math.round((spent / income) * 100) : 0;

  return (
    <div
      role="status"
      className={cn(
        'rounded-2xl border px-4 py-3 text-sm',
        isOver
          ? 'bg-red-50 border-red-200 text-red-700'
          : 'bg-amber-50 border-amber-200 text-amber-800',
      )}
    >
      <p className="font-medium">
        {isOver ? 'You have overspent this budget' : 'You are close to your limit'}
      </p>
      <p className="text-xs mt-0.5">
        {isOver
          ? `You've spent ₦${(spent - income).toLocaleString()} more than your income.`
          : `${usedPercent}% of your income is spent. ₦${(income - spent).toLocaleString()} left.`}
      </p>
    </div>
  );
}
