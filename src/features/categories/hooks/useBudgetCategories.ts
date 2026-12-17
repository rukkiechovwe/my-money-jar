import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '@/lib/api-client';
import { apiErrorMessage, loadError } from '@/lib/errors';
import { BudgetCategory } from '@/types/budget';
import { ApiResponse } from '@/types/index';

export default function useBudgetCategories() {
  const queryClient = useQueryClient();
  const [showCreateCategoryDrawer, setShowCreateCategoryDrawer] =
    useState<boolean>(false);
  const [showEditCategoryDrawer, setShowEditCategoryDrawer] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<BudgetCategory | null>(null);

  const categoriesQuery = useQuery({
    queryKey: ['getAllBudgetCategories'],
    queryFn: async () =>
      (await api.get<ApiResponse<BudgetCategory[]>>('budgets/category')).data,
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) =>
      (await api.delete(`settings/budget-categories/${id}`)).data,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['getAllBudgetCategories'] });
      toast.success('Category deleted');
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, 'Could not delete category'));
    },
  });

  return {
    budgetCategories: categoriesQuery.data?.data ?? [],
    isBudgetCategriesLoading: categoriesQuery.isLoading,
    categoriesError: loadError(categoriesQuery),
    showCreateCategoryDrawer,
    setShowCreateCategoryDrawer,
    showEditCategoryDrawer,
    setShowEditCategoryDrawer,
    selectedCategory,
    setSelectedCategory,
    deleteCategoryMutation,
  };
}
