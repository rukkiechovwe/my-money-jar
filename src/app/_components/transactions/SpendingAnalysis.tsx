import { useQuery } from '@tanstack/react-query';
import { Progress } from '@nextui-org/react';
import { BsPieChart } from 'react-icons/bs';
import { NEAR_LIMIT_RATIO } from '@/lib/budget-math';
import BudgetVisualization from '@/components/BudgetVisualization';
import EmptyState from '@/app/_components/emptyState';
import Loader from '@/app/_components/loader';
import api from '@/app/utils/axiosInstance';
import { useAuthStore } from '@/app/store/useAuthStore';
import { ApiResponse } from '@/app/types/index';
import { EntryFilter, ExpenseDistribution } from '@/app/types/budget';
import { filterParams } from './useEntries';

type Props = {
  filter: EntryFilter;
  /** Income for the same filter, to show how much of it was spent. */
  totalIncome: number;
};

/** Share of income spent and spending by category, for any filter (a budget, a month...). */
export default function SpendingAnalysis({ filter, totalIncome }: Props) {
  const { userData } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ['distribution', filter],
    queryFn: async () =>
      (
        await api.get<ApiResponse<ExpenseDistribution>>(
          `/expenses/distribution?${filterParams(filter)}`,
        )
      ).data,
    enabled: !!userData,
  });

  const totalExpense = data?.data?.totalExpense ?? 0;
  const distributions = data?.data?.distributions ?? [];
  const usedPercent = totalIncome > 0 ? Math.round((totalExpense / totalIncome) * 100) : 0;

  return (
    <div className="space-y-section bg-gray-100 p-card">
      <div className="border border-gray-200 bg-white rounded-3xl p-card space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <p className="text-black-800 font-medium">Income used</p>
            <p className={usedPercent > 100 ? 'text-red-600 font-medium' : 'text-gray-600'}>
              {usedPercent}%
            </p>
          </div>
          <Progress
            aria-label="Share of income spent"
            value={Math.min(usedPercent, 100)}
            maxValue={100}
            size="md"
            radius="md"
            classNames={{
              track: 'bg-gray-200 h-2',
              indicator: usedPercent >= NEAR_LIMIT_RATIO * 100 ? 'bg-red-500 h-2' : 'bg-primary-600 h-2',
            }}
          />
        </div>

        <p className="text-black-800 font-medium">Spending by category</p>
        {isLoading ? (
          <Loader />
        ) : distributions.length > 0 ? (
          <>
            <BudgetVisualization
              id="expense-by-category"
              totalBudget={totalExpense}
              distributions={distributions}
              text="Total spent"
            />
            <div className="flex flex-col gap-stack">
              {distributions.map((category) => (
                <div
                  key={category.uid}
                  className="flex justify-between items-center p-3 bg-[#F7F7F9] rounded-xl border border-[#EFEFF0] text-sm"
                >
                  <div className="flex gap-2 items-center">
                    <span
                      className="inline-block size-3 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="text-[#474747] font-medium">{category.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-[#474747] font-medium">
                      ₦{category.amount.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500">{category.percentage.toFixed(1)}%</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <EmptyState
            icon={<BsPieChart />}
            title="Nothing to analyse yet"
            description="Add expenses to see where your money goes."
          />
        )}
      </div>
    </div>
  );
}
