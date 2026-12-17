import React, { ReactNode } from 'react';
import { BsChevronRight } from 'react-icons/bs';
import { Budget } from '@/types/budget';
import Link from 'next/link';
import { formatDateRange, formatNaira } from '@/lib/format';

type Props = {
  budget: Budget;
  incomeWidth: number;
  expenseWidth: number;
  /** The ⋯ menu (BudgetActions). */
  actions: ReactNode;
};

/**
 * A budget on the Budgets page, as a card (phones and tablets). The whole card opens
 * the budget: the name link is stretched over the card, and the ⋯ menu sits above it.
 */
export default function BudgetItem({ budget, incomeWidth, expenseWidth, actions }: Props) {
  return (
    <div className="bg-white rounded-[20px] flex flex-col relative border border-gray-200 gap-2 py-4 hover:border-primary-300 transition-colors">
      <div className="px-4 w-full justify-between items-center flex">
        <h2 className="text-base font-medium">
          <Link
            href={`/budget/${budget?.uid}`}
            className="after:absolute after:inset-0 after:rounded-[20px] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-primary-500"
          >
            {budget?.name}
          </Link>
        </h2>
        <div className="relative z-10 flex items-center text-xs gap-[12px] text-[#828282]">{actions}</div>
      </div>
      <div className="px-4 mt-[8px] flex flex-col gap-2 w-full">
        <div className="space-y-1">
          <h1 className="flex justify-between w-full text-gray-600">
            <span className="text-xs">Income</span>
            <span className={`font-medium text-xs`}>
              {formatNaira(budget.totalIncome)}
            </span>
          </h1>
          <div
            style={{
              width: `${incomeWidth}%`,
              backgroundColor: '#7C3AED',
              maxWidth: '100%',
            }}
            className="h-3 rounded"
          />
        </div>

        <div className="space-y-1">
          <p className="flex justify-between w-full text-gray-600">
            <span className="text-xs">Expenses</span>
            <span className="font-medium text-xs">{formatNaira(budget.totalExpenses)}</span>
          </p>
          <div
            style={{
              width: `${expenseWidth}%`,
              backgroundColor: '#EC4899',
              maxWidth: '100%',
            }}
            className="h-3 rounded"
          />
        </div>
      </div>
      <div className="w-full mt-1 border-t border-gray-200 pt-2 px-4 flex items-center justify-between gap-2">
        <span className="text-xs text-gray-500">
          {formatDateRange(budget.startDate, budget.endDate)}
        </span>
        {/* A hint only: the whole card is already the link. */}
        <span className="flex gap-1 items-center text-primary-600 text-sm" aria-hidden>
          View details <BsChevronRight size={16} />
        </span>
      </div>
    </div>
  );
}
