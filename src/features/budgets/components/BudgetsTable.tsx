import { MouseEvent, ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import cn from 'classnames';
import { Budget } from '@/types/budget';
import { formatNaira, formatPlainDate } from '@/lib/format';
import { BudgetSpendBar, BudgetStatusBadge, budgetProgress } from './budgetProgress';

type Props = {
  budgets: Budget[];
  /** The ⋯ menu for a budget (BudgetActions). */
  renderActions: (budget: Budget) => ReactNode;
};

const th = 'font-medium py-stack px-3 first:pl-0 last:pr-0';
const td = 'py-stack px-3 first:pl-0 last:pr-0';

/** Budgets page on desktop: one row per budget. */
export default function BudgetsTable({ budgets, renderActions }: Props) {
  const router = useRouter();

  // Clicking anywhere on a row opens the budget. Links and buttons (the name, the ⋯
  // menu) keep their own behaviour, and so do clicks inside the menu, which React
  // passes up to the row even though the menu is drawn outside it.
  const openRow = (event: MouseEvent<HTMLTableRowElement>, budgetId: string) => {
    const target = event.target as HTMLElement;
    if (!event.currentTarget.contains(target)) return;
    if (target.closest('a, button, input, [role="dialog"], [role="menu"]')) return;
    router.push(`/budget/${budgetId}`);
  };

  return (
    <div className="rounded-3xl border border-gray-200 bg-white px-card py-2 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-gray-500 border-b border-gray-200">
            <th scope="col" className={th}>Budget</th>
            <th scope="col" className={th}>Dates</th>
            <th scope="col" className={cn(th, 'text-right')}>Income</th>
            <th scope="col" className={cn(th, 'w-[24%]')}>Spent</th>
            <th scope="col" className={cn(th, 'text-right')}>Left</th>
            <th scope="col" className={cn(th, 'w-10')}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {budgets.map((budget) => {
            const income = Number(budget.totalIncome) || 0;
            const spent = Number(budget.totalExpenses) || 0;
            const { left, percent } = budgetProgress(income, spent);
            return (
              <tr
                key={budget.uid}
                onClick={(event) => openRow(event, budget.uid)}
                className="border-b border-gray-100 last:border-0 hover:bg-gray-100/60 align-middle cursor-pointer"
              >
                <td className={td}>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      href={`/budget/${budget.uid}`}
                      className="font-medium text-black-800 hover:text-primary-700"
                    >
                      {budget.name}
                    </Link>
                    <BudgetStatusBadge totalIncome={income} totalExpenses={spent} />
                  </div>
                  {budget.purpose && (
                    <p className="text-xs text-gray-500 truncate max-w-[18rem]">{budget.purpose}</p>
                  )}
                </td>
                <td className={cn(td, 'whitespace-nowrap text-black-800')}>
                  {formatPlainDate(budget.startDate)} – {formatPlainDate(budget.endDate)}
                </td>
                <td className={cn(td, 'text-right tabular-nums whitespace-nowrap text-black-800')}>
                  {formatNaira(income)}
                </td>
                <td className={td}>
                  <div className="flex items-center justify-between gap-2 tabular-nums">
                    <span className="text-black-800">{formatNaira(spent)}</span>
                    {income > 0 && <span className="text-xs text-gray-500">{Math.round(percent)}%</span>}
                  </div>
                  <BudgetSpendBar totalIncome={income} totalExpenses={spent} className="mt-1.5" />
                </td>
                <td
                  className={cn(
                    td,
                    'text-right font-medium tabular-nums whitespace-nowrap',
                    left < 0 ? 'text-red-600' : 'text-black-800',
                  )}
                >
                  {left < 0 ? '-' : ''}
                  {formatNaira(Math.abs(left))}
                </td>
                <td className={cn(td, 'text-right')}>{renderActions(budget)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
