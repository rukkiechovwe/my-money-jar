import Link from 'next/link';
import cn from 'classnames';
import { BsChevronRight } from 'react-icons/bs';
import { Icons } from '@/components/icons';
import { formatNaira } from '@/lib/format';
import { BudgetStatusBadge, budgetProgress } from './budgetProgress';

type Props = {
  name: string;
  percentageIncomeUsed: number;
  totalIncome: number;
  leftToSpend: number;
  budgetId: string;
};

export default function BudgetItemHome({
  name,
  percentageIncomeUsed,
  totalIncome,
  leftToSpend,
  budgetId,
}: Props) {
  const totalExpenses = totalIncome - leftToSpend;
  const { isOver, isNearLimit } = budgetProgress(totalIncome, totalExpenses);

  return (
    <div className="bg-gray-100 rounded-[20px] flex flex-col relative border border-gray-200 gap-2 py-3">
      <div className="space-y-4">
        <div className="px-4 w-full justify-between items-center flex">
          <div className="flex items-center gap-2">
            <p className="font-medium">{name}</p>
            <BudgetStatusBadge totalIncome={totalIncome} totalExpenses={totalExpenses} />
          </div>
          <Link
            href={`/budget/${budgetId}`}
            aria-label={`Open ${name}`}
            className="bg-white rounded-full h-10 w-10 flex items-center justify-center"
          >
            <span className="*:size-4">{Icons.export}</span>
          </Link>
        </div>
        <div className="px-4 space-y-2 w-full">
          <div className="flex justify-between text-xs text-gray-600 font-medium">
            <p>
              Budget <br />
              <span className="text-sm text-gray-800">{formatNaira(totalIncome)}</span>
            </p>
            <p className="text-right">
              Left to spend <br />
              <span className={cn('text-sm text-gray-800', isOver && '!text-red-600')}>
                {formatNaira(leftToSpend)}
              </span>
            </p>
          </div>
          <div className="w-full rounded h-3 relative overflow-hidden bg-white">
            <div
              className={cn(
                'rounded h-3',
                isOver ? 'bg-red-500' : isNearLimit ? 'bg-amber-500' : 'bg-primary-600',
              )}
              style={{ width: `${Math.min(percentageIncomeUsed, 100)}%` }}
            />
          </div>
        </div>
      </div>
      <div className="w-full mt-1 border-t border-gray-200 pt-2 px-4 flex items-center justify-end">
        <Link
          href={`/budget/${budgetId}`}
          className="flex gap-1 items-center text-primary-600 text-sm"
        >
          <span>Track Expenses</span> <BsChevronRight size={16} />
        </Link>
      </div>
    </div>
  );
}
