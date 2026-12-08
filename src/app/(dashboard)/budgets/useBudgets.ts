import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteBudgetApi } from '@/app/services/BudgetService';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/app/store/useAuthStore';
import { useBudgetStore } from '@/app/store/useBudgetStore';
import api from '@/app/utils/axiosInstance';
import { CreateBudgetForm } from '@/app/types/budget';

export default function useBudgets() {
  const queryClient = useQueryClient();
  const { budgets, isLoadingBudgets } = useBudgetStore();
  const { userData } = useAuthStore();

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
      console.error('Error deleting budget:', error);
    },
  });

  const duplicateBudgeteMutation = useMutation({
    mutationFn: (id: string) => api.post(`budgets/${id}/duplicate`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['getAllBudgets'] });
      toast.success('Budget duplicated');
    },
    onError: (error: unknown) => {
      console.error('Error duplicating budget:', error);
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
    budgets,
    deleteBudgetMutation,
    isPending: isLoadingBudgets,
    showDeleteBudgetModal,
    setShowDeleteBudgetModal,
    duplicateBudgeteMutation,
  };
}
