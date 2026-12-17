import { ErrorResponse } from '@/types/index';
import api from '@/lib/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { refreshMoneyQueries } from '@/features/entries/hooks/useEntries';
import { apiErrorMessage } from '@/lib/errors';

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
      toast.error(apiErrorMessage(error, 'Could not delete the budget'));
    },
  });

  return { deleteBudgetMutation };
}
