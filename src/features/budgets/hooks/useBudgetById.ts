import { useQuery } from '@tanstack/react-query';
import { clampDate } from '@/lib/budget-math';
import api from '@/lib/api-client';
import { loadError } from '@/lib/errors';
import { ApiResponse } from '@/types/index';
import { BudgetDetails, BudgetStats } from '@/types/budget';
import { localToday } from '@/lib/format';

export default function useBudgetById({ budgetId }: { budgetId: string }) {
  const enabled = !!budgetId;

  const detailsQuery = useQuery({
    queryKey: ['getSingleBudget', budgetId],
    queryFn: async () =>
      (await api.get<ApiResponse<BudgetDetails>>(`/budgets/${budgetId}`)).data,
    enabled,
  });

  const statsQuery = useQuery({
    queryKey: ['getBudgetStats', budgetId],
    queryFn: async () =>
      (await api.get<ApiResponse<BudgetStats>>(`/budgets/${budgetId}/stats`)).data,
    enabled,
  });

  // New entries default to today, moved into the budget's dates if today is outside them.
  const details = detailsQuery.data?.data;
  const defaultEntryDate = details
    ? clampDate(localToday(), details.startDate, details.endDate)
    : undefined;

  return {
    budgetDetails: details,
    isLoadingBudgetDetails: detailsQuery.isLoading,
    detailsError: loadError(detailsQuery),
    defaultEntryDate,
    budgetStats: statsQuery.data?.data ?? { totalIncome: 0, totalExpense: 0, amountLeft: 0 },
    isLoadingBudgetStats: statsQuery.isLoading,
    statsError: loadError(statsQuery),
  };
}
