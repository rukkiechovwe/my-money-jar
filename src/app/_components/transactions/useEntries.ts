import {
  QueryClient,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '@/app/utils/axiosInstance';
import { useAuthStore } from '@/app/store/useAuthStore';
import { ApiResponse } from '@/app/types/index';
import {
  Budget,
  BudgetApiResponse,
  BudgetCategory,
  BudgetStats,
  EntryFilter,
  Expense,
  Income,
} from '@/app/types/budget';

/*
 * Data hooks shared by the budget page and the Transactions page. Both show the
 * same lists; only the filter differs (one budget, a month, no budget...).
 */

const PAGE_SIZE = 20;

/** Query string for a filter, leaving out empty values. */
export function filterParams(filter: EntryFilter, extra: Record<string, string | number> = {}) {
  const params = new URLSearchParams();
  Object.entries({ ...filter, ...extra }).forEach(([key, value]) => {
    if (value !== undefined && value !== '') params.set(key, String(value));
  });
  return params.toString();
}

/**
 * Everything that shows money totals. Called after any income or expense change,
 * since one entry can appear on the budget page, the Transactions page and home.
 */
export function refreshMoneyQueries(queryClient: QueryClient) {
  return Promise.all(
    [
      'expenses',
      'incomes',
      'summary',
      'distribution',
      'getBudgetStats',
      'getSingleBudget',
      'getAllBudgets',
    ].map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
  );
}

function useEntryList<T>(kind: 'expenses' | 'incomes', filter: EntryFilter) {
  const { userData } = useAuthStore();
  const query = useInfiniteQuery({
    queryKey: [kind, filter],
    queryFn: async ({ pageParam }) =>
      (
        await api.get<ApiResponse<BudgetApiResponse<T[]>>>(
          `/${kind}?${filterParams(filter, { page: pageParam, limit: PAGE_SIZE })}`,
        )
      ).data.data,
    initialPageParam: 1,
    getNextPageParam: (last, pages) =>
      pages.length * PAGE_SIZE < last.totalRecords ? pages.length + 1 : undefined,
    enabled: !!userData,
  });
  const pages = query.data?.pages ?? [];
  return {
    items: pages.flatMap((p) => p.docs),
    total: pages[0]?.totalAmount ?? 0,
    count: pages[0]?.totalRecords ?? 0,
    isLoading: query.isLoading,
    hasMore: !!query.hasNextPage,
    loadMore: () => query.fetchNextPage(),
    isLoadingMore: query.isFetchingNextPage,
  };
}

export const useExpenses = (filter: EntryFilter) => useEntryList<Expense>('expenses', filter);
export const useIncomes = (filter: EntryFilter) => useEntryList<Income>('incomes', filter);

/**
 * How many incomes or expenses match a filter. Reads one row and uses the list's
 * totalRecords, so no extra API is needed. Refreshed with the other money queries
 * because its key starts with 'incomes' / 'expenses'.
 */
export function useEntryCount(kind: 'expenses' | 'incomes', filter: EntryFilter) {
  const { userData } = useAuthStore();
  const { data, isLoading } = useQuery({
    queryKey: [kind, filter, 'count'],
    queryFn: async () =>
      (
        await api.get<ApiResponse<BudgetApiResponse<unknown[]>>>(
          `/${kind}?${filterParams(filter, { page: 1, limit: 1 })}`,
        )
      ).data.data.totalRecords,
    enabled: !!userData,
  });
  return { count: data ?? 0, isLoading };
}

/** Delete an income or expense, then refresh every total. */
export function useDeleteEntry(kind: 'expenses' | 'incomes') {
  const queryClient = useQueryClient();
  const label = kind === 'expenses' ? 'Expense' : 'Income';
  return useMutation({
    mutationFn: async (id: string) => (await api.delete(`/${kind}/${id}`)).data,
    onSuccess: async () => {
      await refreshMoneyQueries(queryClient);
      toast.success(`${label} deleted`);
    },
    onError: () => {
      toast.error(`Could not delete the ${label.toLowerCase()}`);
    },
  });
}

/** The user's budgets, for the Budget field in the income and expense forms. */
export function useBudgetOptions() {
  const { userData } = useAuthStore();
  const { data, isLoading } = useQuery({
    queryKey: ['getAllBudgets', 'options'],
    queryFn: async () =>
      (await api.get<ApiResponse<BudgetApiResponse<Budget[]>>>('/budgets?limit=100')).data.data
        .docs,
    enabled: !!userData,
  });
  return { budgets: data ?? [], isLoading };
}

/** The user's categories. Same cache entry as the Settings → Categories page. */
export function useCategoryOptions() {
  const { userData } = useAuthStore();
  const { data, isLoading } = useQuery({
    queryKey: ['getAllBudgetCategories'],
    queryFn: async () => (await api.get<ApiResponse<BudgetCategory[]>>('budgets/category')).data,
    enabled: !!userData,
  });
  return { categories: data?.data ?? [], isLoading };
}

/** Income, spending and what is left for a filter (GET /summary). */
export function useSummary(filter: EntryFilter) {
  const { userData } = useAuthStore();
  const { data, isLoading } = useQuery({
    queryKey: ['summary', filter],
    queryFn: async () =>
      (await api.get<ApiResponse<BudgetStats & { month: string | null }>>(`/summary?${filterParams(filter)}`))
        .data.data,
    enabled: !!userData,
  });
  return {
    summary: data ?? { totalIncome: 0, totalExpense: 0, amountLeft: 0, month: null },
    isLoading,
  };
}
