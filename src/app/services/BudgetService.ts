import toast from 'react-hot-toast';
import api from '../utils/axiosInstance';
import { ApiResponse } from '../types/index';
import { Budget, BudgetApiResponse, BudgetCategory } from '../types/budget';

// All requests are authenticated by the session cookie; no token is passed around.

export const createBudgetCategoryApi = async (data: { name: string }) => {
  try {
    const response = await api.post<ApiResponse<BudgetCategory>>('budgets/category', data);
    toast.success(response.data.message);
    return response.data.data;
  } catch (error: any) {
    toast.error(error?.response?.data?.message || 'An error occurred');
    throw error;
  }
};

export const GetAllBudgetsApi = async () => {
  try {
    const response = await api.get<ApiResponse<BudgetApiResponse<Budget[]>>>('budgets', {
      params: { page: 1, limit: 100 },
    });
    return response.data.data.docs;
  } catch (error: any) {
    toast.error(error?.response?.data?.message || 'Could not load your budgets');
    return [];
  }
};

export const deleteBudgetApi = async (id: string) => {
  try {
    const response = await api.delete(`budgets/${id}`);
    return response.data;
  } catch (error: any) {
    toast.error(error?.response?.data?.message || 'An error occurred');
    throw error;
  }
};
