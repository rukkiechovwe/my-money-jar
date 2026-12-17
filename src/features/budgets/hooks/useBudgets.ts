import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { GetAllBudgetsApi, deleteBudgetApi } from '@/features/budgets/api';
import toast from 'react-hot-toast';
import api from '@/lib/api-client';
import { apiErrorMessage, loadError } from '@/lib/errors';
import { CreateBudgetForm } from '@/types/budget';

export default function useBudgets() {
  const queryClient = useQueryClient();
  // Same cache entry as the layout and Home, so this does not fetch twice.
  const budgetsQuery = useQuery({ queryKey: ['getAllBudgets'], queryFn: GetAllBudgetsApi });

  const [createBudgetComponent, setCreateBudgetComponent] = useState<boolean>(false);
  const [showDeleteBudgetModal, setShowDeleteBudgetModal] = useState<boolean>(false);

  const [budgetId, setBudgetId] = useState<string | null>(null);
  const [typeOfDrawer, setTypeOfDrawer] = useState<'create' | 'edit'>('create');
  const [budgetData, setBudgetData] = useState<CreateBudgetForm>();

  const deleteBudgetMutation = useMutation({
    mutationFn: (id: string) => deleteBudgetApi(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['getAllBudgets'] });
      toast.success('Budget deleted');
    },
    onError: (error: unknown) => {
      toast.error(apiErrorMessage(error, 'Could not delete the budget'));
    },
  });

  const duplicateBudgeteMutation = useMutation({
    mutationFn: (id: string) => api.post(`budgets/${id}/duplicate`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['getAllBudgets'] });
      toast.success('Budget duplicated');
    },
    onError: (error: unknown) => {
      toast.error(apiErrorMessage(error, 'Could not duplicate the budget'));
    },
  });

  return {
    createBudgetComponent,
    setCreateBudgetComponent,
    budgetId,
    setBudgetId,
    typeOfDrawer,
    setTypeOfDrawer,
    budgetData,
    setBudgetData,
    budgets: budgetsQuery.data ?? [],
    deleteBudgetMutation,
    isPending: budgetsQuery.isLoading,
    budgetsError: loadError(budgetsQuery),
    showDeleteBudgetModal,
    setShowDeleteBudgetModal,
    duplicateBudgeteMutation,
  };
}
