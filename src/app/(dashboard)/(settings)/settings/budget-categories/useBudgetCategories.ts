import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import api from '@/app/utils/axiosInstance';
import { BudgetCategory } from '@/app/types/budget';
import { ApiResponse } from '@/app/types/index';
import { useAuthStore } from '@/app/store/useAuthStore';

export default function useBudgetCategories() {
  const { userData } = useAuthStore();
  const queryClient = useQueryClient();
  const [showCreateCategoryDrawer, setShowCreateCategoryDrawer] =
    useState<boolean>(false);
  const [showEditCategoryDrawer, setShowEditCategoryDrawer] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<BudgetCategory | null>(null);

  const { data: budgetCategories, isLoading: isBudgetCategriesLoading } = useQuery({
    queryKey: ['getAllBudgetCategories'],
    queryFn: async () =>
      (await api.get<ApiResponse<BudgetCategory[]>>('budgets/category')).data,
    enabled: !!userData,
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) =>
      (await api.delete(`settings/budget-categories/${id}`)).data,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['getAllBudgetCategories'] });
      toast.success('Category deleted');
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error?.response?.data?.message || 'Could not delete category');
    },
  });

  return {
    budgetCategories: budgetCategories?.data ?? [],
    isBudgetCategriesLoading,
    showCreateCategoryDrawer,
    setShowCreateCategoryDrawer,
    showEditCategoryDrawer,
    setShowEditCategoryDrawer,
    selectedCategory,
    setSelectedCategory,
    deleteCategoryMutation,
  };
}
