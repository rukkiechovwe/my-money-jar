import api from '@/lib/api-client';
import { ApiResponse } from '@/types/index';
import { Budget, BudgetApiResponse, BudgetCategory } from '@/types/budget';

// All requests are authenticated by the session cookie; no token is passed around.

// Errors are passed on; the hook that calls each one shows the message.

export const createBudgetCategoryApi = async (data: { name: string }) => {
  const response = await api.post<ApiResponse<BudgetCategory>>('budgets/category', data);
  return response.data.data;
};

/**
 * Every budget. A failure is passed on (not turned into an empty list) so screens
 * can say the budgets didn't load instead of "No budget created yet".
 */
export const GetAllBudgetsApi = async () => {
  const response = await api.get<ApiResponse<BudgetApiResponse<Budget[]>>>('budgets', {
    params: { page: 1, limit: 100 },
  });
  return response.data.data.docs;
};

export const deleteBudgetApi = async (id: string) => {
  const response = await api.delete(`budgets/${id}`);
  return response.data;
};
