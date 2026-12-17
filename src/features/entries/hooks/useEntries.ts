import {
  QueryClient,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "@/lib/api-client";
import { apiErrorMessage, loadError } from "@/lib/errors";
import { GetAllBudgetsApi } from "@/features/budgets/api";
import { ApiResponse } from "@/types/index";
import {
  BudgetApiResponse,
  BudgetCategory,
  BudgetStats,
  EntryFilter,
  Expense,
  Income,
} from "@/types/budget";

const PAGE_SIZE = 20;

export function filterParams(
  filter: EntryFilter,
  extra: Record<string, string | number> = {},
) {
  const params = new URLSearchParams();
  Object.entries({ ...filter, ...extra }).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });
  return params.toString();
}

export function refreshMoneyQueries(queryClient: QueryClient) {
  return Promise.all(
    [
      "expenses",
      "incomes",
      "summary",
      "distribution",
      "insights",
      "getBudgetStats",
      "getSingleBudget",
      "getAllBudgets",
    ].map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
  );
}

function useEntryList<T>(
  kind: "expenses" | "incomes",
  filter: EntryFilter,
  pageSize = PAGE_SIZE,
) {
  const query = useInfiniteQuery({
    queryKey: [kind, filter, pageSize],
    queryFn: async ({ pageParam }) =>
      (
        await api.get<ApiResponse<BudgetApiResponse<T[]>>>(
          `/${kind}?${filterParams(filter, { page: pageParam, limit: pageSize })}`,
        )
      ).data.data,
    initialPageParam: 1,
    getNextPageParam: (last, pages) =>
      pages.length * pageSize < last.totalRecords
        ? pages.length + 1
        : undefined,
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
    loadError: loadError(query),
  };
}

export const useExpenses = (filter: EntryFilter, pageSize?: number) =>
  useEntryList<Expense>("expenses", filter, pageSize);
export const useIncomes = (filter: EntryFilter, pageSize?: number) =>
  useEntryList<Income>("incomes", filter, pageSize);

export function useEntryCount(
  kind: "expenses" | "incomes",
  filter: EntryFilter,
) {
  const query = useQuery({
    queryKey: [kind, filter, "count"],
    queryFn: async () =>
      (
        await api.get<ApiResponse<BudgetApiResponse<unknown[]>>>(
          `/${kind}?${filterParams(filter, { page: 1, limit: 1 })}`,
        )
      ).data.data.totalRecords,
  });
  return {
    count: query.data ?? 0,
    isLoading: query.isLoading,
    loadError: loadError(query),
  };
}

export function useDeleteEntry(kind: "expenses" | "incomes") {
  const queryClient = useQueryClient();
  const label = kind === "expenses" ? "Expense" : "Income";
  return useMutation({
    mutationFn: async (id: string) => (await api.delete(`/${kind}/${id}`)).data,
    onSuccess: async () => {
      await refreshMoneyQueries(queryClient);
      toast.success(`${label} deleted`);
    },
    onError: (error) => {
      toast.error(
        apiErrorMessage(error, `Could not delete the ${label.toLowerCase()}`),
      );
    },
  });
}

export function useBudgetOptions() {
  const query = useQuery({
    queryKey: ["getAllBudgets"],
    queryFn: GetAllBudgetsApi,
  });
  return {
    budgets: query.data ?? [],
    isLoading: query.isLoading,
    loadError: loadError(query),
  };
}

export function useCategoryOptions() {
  const query = useQuery({
    queryKey: ["getAllBudgetCategories"],
    queryFn: async () =>
      (await api.get<ApiResponse<BudgetCategory[]>>("budgets/category")).data,
  });
  return {
    categories: query.data?.data ?? [],
    isLoading: query.isLoading,
    loadError: loadError(query),
  };
}

export function useSummary(filter: EntryFilter) {
  const query = useQuery({
    queryKey: ["summary", filter],
    queryFn: async () =>
      (
        await api.get<ApiResponse<BudgetStats & { month: string | null }>>(
          `/summary?${filterParams(filter)}`,
        )
      ).data.data,
  });
  return {
    summary: query.data ?? {
      totalIncome: 0,
      totalExpense: 0,
      amountLeft: 0,
      month: null,
    },
    isLoading: query.isLoading,
    loadError: loadError(query),
  };
}
