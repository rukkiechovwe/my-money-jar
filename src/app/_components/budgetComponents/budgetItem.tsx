import React, { ReactNode } from 'react';
import { BsChevronRight } from 'react-icons/bs';
import { Budget } from '@/app/types/budget';
import Link from 'next/link';

type Props = {
  budget: Budget;
  incomeWidth: number;
  expenseWidth: number;
  /** The ⋯ menu (BudgetActions). */
  actions: ReactNode;
};

/** A budget on the Budgets page, as a card (phones and tablets). */
export default function BudgetItem({ budget, incomeWidth, expenseWidth, actions }: Props) {
  return (
    <div className="bg-white rounded-[20px] flex flex-col relative border border-gray-200 gap-2 py-4">
      <div className="px-4 w-full justify-between items-center flex">
        <h1 className="text-base font-medium">{budget?.name}</h1>
        <div className="flex items-center text-xs gap-[12px] text-[#828282]">{actions}</div>
      </div>
      <div className="px-4 mt-[8px] flex flex-col gap-2 w-full">
        <div className="space-y-1">
          <h1 className="flex justify-between w-full text-gray-600">
            <span className="text-2xs">Income</span>
            <span className={`font-medium text-xs`}>
              ₦ {budget?.totalIncome.toLocaleString()}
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
            <span className="text-2xs">Expenses</span>
            <span className="font-medium text-xs">₦ {budget?.totalExpenses.toLocaleString()}</span>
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
          {budget?.startDate} – {budget?.endDate}
        </span>
        <Link
          href={`/budget/${budget?.uid}`}
          className="flex gap-1 items-center text-primary-600 text-sm"
        >
          <span>View details</span> <BsChevronRight size={16} />
        </Link>
      </div>
    </div>
  );
}
