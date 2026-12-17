import Link from 'next/link';
import cn from 'classnames';
import { Skeleton } from '@nextui-org/react';
import { BsPlus, BsWallet2 } from 'react-icons/bs';
import { Budget } from '@/types/budget';
import { EmptyStateDarkBg } from '@/components/ui/emptyState';
import ErrorState from '@/components/ui/errorState';
import { LoadError } from '@/lib/errors';
import { formatNaira, formatPlainDate } from '@/lib/format';
import BudgetItemHome from './budgetItemHome';
import { BudgetSpendBar, BudgetStatusBadge, budgetProgress } from './budgetProgress';

type Props = {
  /** Budgets whose dates include today. */
  activeBudgets: Budget[];
  /** Whether the user has any budget at all (changes the empty message). */
  hasBudgets: boolean;
  isLoading: boolean;
  loadError: LoadError;
  onCreate: () => void;
};

/** Home: budgets running today. A table on desktop, cards on smaller screens. */
export default function ActiveBudgets({ activeBudgets, hasBudgets, isLoading, loadError, onCreate }: Props) {
  return (
    <section className="space-y-4 min-w-0">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-medium">Active budgets</h2>
        {hasBudgets && (
          <Link href="/budgets" className="text-sm text-primary-600">
            All budgets
          </Link>
        )}
      </div>

      {isLoading ? (
        <Skeleton className="h-[160px] w-full rounded-3xl" />
      ) : loadError.failed ? (
        <div className="rounded-3xl border border-gray-200 bg-white p-card">
          <ErrorState
            what="your budgets"
            error={loadError.error}
            onRetry={loadError.retry}
            isRetrying={loadError.isRetrying}
          />
        </div>
      ) : activeBudgets.length === 0 ? (
        hasBudgets ? (
          <p className="rounded-3xl border border-dashed border-gray-300 p-card text-sm text-gray-500 text-center">
            No budget covers today.{' '}
            <Link href="/budgets" className="text-primary-600">
              See all budgets
            </Link>{' '}
            or create a new one.
          </p>
        ) : (
          <EmptyStateDarkBg
            icon={<BsWallet2 />}
            title="No budget created yet"
            buttonText="Create a budget"
            buttonIcon={<BsPlus size={16} />}
            onClick={onCreate}
          />
        )
      ) : (
        <>
          {/* Phones and tablets */}
          <div className="grid gap-stack md:grid-cols-2 lg:hidden">
            {activeBudgets.map((budget) => (
              <BudgetItemHome
                key={budget.uid}
                name={budget.name}
                percentageIncomeUsed={budgetProgress(budget.totalIncome, budget.totalExpenses).percent}
                totalIncome={budget.totalIncome}
                leftToSpend={budget.totalIncome - budget.totalExpenses}
                budgetId={budget.uid}
              />
            ))}
          </div>

          {/* Desktop */}
          <div className="hidden lg:block rounded-3xl border border-gray-200 bg-white p-card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b border-gray-200">
                  <th scope="col" className="font-medium pb-stack pr-3">Budget</th>
                  <th scope="col" className="font-medium pb-stack px-3 w-[38%]">Spent</th>
                  <th scope="col" className="font-medium pb-stack pl-3 text-right">Left</th>
                </tr>
              </thead>
              <tbody>
                {activeBudgets.map((budget) => {
                  const { left, percent } = budgetProgress(budget.totalIncome, budget.totalExpenses);
                  return (
                    <tr key={budget.uid} className="border-b border-gray-100 last:border-0 align-top">
                      <td className="py-stack pr-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            href={`/budget/${budget.uid}`}
                            className="font-medium text-black-800 hover:text-primary-700"
                          >
                            {budget.name}
                          </Link>
                          <BudgetStatusBadge
                            totalIncome={budget.totalIncome}
                            totalExpenses={budget.totalExpenses}
                          />
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">Ends {formatPlainDate(budget.endDate)}</p>
                      </td>
                      <td className="py-stack px-3">
                        <p className="tabular-nums text-black-800">
                          {formatNaira(budget.totalExpenses)}{' '}
                          <span className="text-xs text-gray-500">
                            {budget.totalIncome > 0 ? `of ${formatNaira(budget.totalIncome)}` : 'no income yet'}
                          </span>
                        </p>
                        <BudgetSpendBar
                          totalIncome={budget.totalIncome}
                          totalExpenses={budget.totalExpenses}
                          className="mt-2"
                        />
                        {budget.totalIncome > 0 && (
                          <p className="text-xs text-gray-500 mt-1">{Math.round(percent)}% used</p>
                        )}
                      </td>
                      <td
                        className={cn(
                          'py-stack pl-3 text-right font-medium tabular-nums whitespace-nowrap',
                          left < 0 ? 'text-red-600' : 'text-black-800',
                        )}
                      >
                        {left < 0 ? '-' : ''}
                        {formatNaira(Math.abs(left))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
