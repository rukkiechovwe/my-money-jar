import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import api from '@/lib/api-client';
import { apiErrorMessage } from '@/lib/errors';
import { ApiResponse } from '@/types/index';
import { Budget } from '@/types/budget';

/** Copy a budget (with its regular income) and open the copy. */
export default function useDuplicateBudget(budgetId: string) {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: async () =>
      (await api.post<ApiResponse<Budget>>(`budgets/${budgetId}/duplicate`)).data,
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['getAllBudgets'] });
      toast.success('Budget duplicated');
      router.push(`/budget/${data.data.uid}`);
    },
    onError: (error) => toast.error(apiErrorMessage(error, 'Could not duplicate budget')),
  });
}
