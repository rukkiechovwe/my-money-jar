import { ErrorResponse } from '@/app/types/index';
import api from '@/app/utils/axiosInstance';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { refreshMoneyQueries } from '@/app/_components/transactions/useEntries';

type Props = {
  budgetId: string;
  handleCloseDeleteModal: () => void;
  handleOpenSuccessfulModal: () => void;
};

export default function useDeleteBudget({
  budgetId,
  handleCloseDeleteModal,
  handleOpenSuccessfulModal,
}: Props) {
  const queryClient = useQueryClient();

  const deleteBudgetMutation = useMutation({
    /** keepEntries: true keeps its income and expenses as normal entries; false deletes them. */
    mutationFn: async (keepEntries: boolean) =>
      api.delete(`/budgets/${budgetId}?keepEntries=${keepEntries}`),
    onSuccess: () => {
      handleCloseDeleteModal();
      handleOpenSuccessfulModal();
      // Totals change either way: kept entries move to "No budget".
      refreshMoneyQueries(queryClient);
    },
    onError: (error: AxiosError<ErrorResponse>) => {
      toast.error(error?.response?.data?.message || 'Could not delete the budget');
    },
  });

  return { deleteBudgetMutation };
}
