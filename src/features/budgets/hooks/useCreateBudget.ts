import { CreateBudgetForm } from '@/types/budget';
import toast from 'react-hot-toast';
import api from '@/lib/api-client';
import { apiErrorMessage } from '@/lib/errors';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Dispatch, SetStateAction, useState } from 'react';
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

  const [showLoadingModal, setShowLoadingModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const createBudgetMutation = useMutation({
    mutationFn: (values: CreateBudgetForm) => api.post('/budgets', values),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['getAllBudgets'] });

      setShowLoadingModal(false);
      setShowSuccessModal(true);
      setTimeout(() => {
        navigate.push(`/budget/${data.data.data.uid}`);
        setShowSuccessModal(false);
        setShow(false);
      }, 2000);
    },
    onError: (error: unknown) => {
      setShowLoadingModal(false);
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

      setShowLoadingModal(false);
      setShowSuccessModal(true);
      setShow(false);
      if (setTypeOfDrawer) {
        setTypeOfDrawer('create');
      }
    },
    onError: (error: unknown) => {
      setShowLoadingModal(false);
      toast.error(apiErrorMessage(error, 'Could not save the budget'));
    },
  });

  const onSubmit: SubmitHandler<CreateBudgetForm> = async (data) => {
    // console.log('log data', data);
    setShowLoadingModal(true);
    // Failures are shown by onError above; the form stays open with what was typed.
    try {
      if (type === 'edit') {
        await editBudgetMutation.mutateAsync(data);
      } else {
        await createBudgetMutation.mutateAsync(data);
      }
    } catch {
      // already handled
    }
  };
  return {
    onSubmit,
    showLoadingModal,
    handleShowLoadingModal: () => setShowLoadingModal(false),
    showSuccessModal,
    handleShowSuccessModal: () => setShowSuccessModal(false),
  };
}
