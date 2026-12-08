import { useQuery } from '@tanstack/react-query';
import { clampDate } from '@/lib/budget-math';
import api from '@/app/utils/axiosInstance';
import { useAuthStore } from '@/app/store/useAuthStore';
import { ApiResponse } from '@/app/types/index';
import { BudgetDetails, BudgetStats } from '@/app/types/budget';
import { localToday } from '@/app/_components/transactions/format';

export default function useBudgetById({ budgetId }: { budgetId: string }) {
  const { userData } = useAuthStore();
  const enabled = !!userData && !!budgetId;

  const { data: budgetDetails, isLoading: isLoadingBudgetDetails } = useQuery({
    queryKey: ['getSingleBudget', budgetId],
    queryFn: async () =>
      (await api.get<ApiResponse<BudgetDetails>>(`/budgets/${budgetId}`)).data,
    enabled,
  });

  const { data: budgetStats, isLoading: isLoadingBudgetStats } = useQuery({
    queryKey: ['getBudgetStats', budgetId],
    queryFn: async () =>
      (await api.get<ApiResponse<BudgetStats>>(`/budgets/${budgetId}/stats`)).data,
    enabled,
  });

  // New entries default to today, moved into the budget's dates if today is outside them.
  const details = budgetDetails?.data;
  const defaultEntryDate = details
    ? clampDate(localToday(), details.startDate, details.endDate)
    : undefined;

  return {
    budgetDetails: details,
    isLoadingBudgetDetails,
    defaultEntryDate,
    budgetStats: budgetStats?.data ?? { totalIncome: 0, totalExpense: 0, amountLeft: 0 },
    isLoadingBudgetStats,
  };
}
