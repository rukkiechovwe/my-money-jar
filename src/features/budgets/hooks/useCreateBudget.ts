import { CreateBudgetForm } from '@/types/budget';
import toast from 'react-hot-toast';
import api from '@/lib/api-client';
import { apiErrorMessage } from '@/lib/errors';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Dispatch, SetStateAction } from 'react';
import { SubmitHandler } from 'react-hook-form';

export default function useCreateBudget({
  setShow,
  type,
  budgetId,
  setTypeOfDrawer,
}: {
  setShow: (i: boolean) => void;
  type: 'create' | 'edit';
  budgetId?: string;
  setTypeOfDrawer?: Dispatch<SetStateAction<'create' | 'edit'>>;
}) {
  const queryClient = useQueryClient();
  const navigate = useRouter();

  const createBudgetMutation = useMutation({
    mutationFn: (values: CreateBudgetForm) => api.post('/budgets', values),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['getAllBudgets'] });
      toast.success('Budget created');
      setShow(false);
      navigate.push(`/budget/${data.data.data.uid}`);
    },
    onError: (error: unknown) => {
      toast.error(apiErrorMessage(error, 'Could not create the budget'));
    },
  });

  const editBudgetMutation = useMutation({
    mutationFn: (values: CreateBudgetForm) => api.patch(`/budgets/${budgetId}`, values),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['getAllBudgets'] }),
        queryClient.invalidateQueries({ queryKey: ['getSingleBudget', budgetId] }),
      ]);
      toast.success('Budget updated');
      setShow(false);
      if (setTypeOfDrawer) {
        setTypeOfDrawer('create');
      }
    },
    onError: (error: unknown) => {
      toast.error(apiErrorMessage(error, 'Could not save the budget'));
    },
  });

  // Failures are shown by onError above; the form stays open with what was typed.
  const onSubmit: SubmitHandler<CreateBudgetForm> = (data) => {
    if (type === 'edit') editBudgetMutation.mutate(data);
    else createBudgetMutation.mutate(data);
  };

  return {
    onSubmit,
    isSaving: createBudgetMutation.isPending || editBudgetMutation.isPending,
  };
}
