import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import api from '@/app/utils/axiosInstance';
import { parseNaira } from '@/app/utils/money';
import { Income, IncomeFrequency } from '@/app/types/budget';
import { refreshMoneyQueries } from '@/app/_components/transactions/useEntries';

export interface IncomeForm {
  name: string;
  amount: string;
  date: string;
}

interface IncomePayload {
  name: string;
  amount: number;
  date: string;
  frequency: IncomeFrequency;
  /** null: not in any budget. */
  budgetId: string | null;
}

export default function useAddIncome({
  setShow,
  income,
}: {
  setShow: (show: boolean) => void;
  /** The income being edited; null or undefined when adding. */
  income?: Income | null;
}) {
  const queryClient = useQueryClient();
  const isEditing = !!income;

  const onSuccess = (message: string) => () => {
    // Close straight away; the lists and totals refresh in the background.
    setShow(false);
    toast.success(message);
    refreshMoneyQueries(queryClient);
  };
  const onError = (error: AxiosError<{ message: string }>) => {
    toast.error(error?.response?.data?.message || 'Could not save the income');
  };

  const saveMutation = useMutation({
    mutationFn: async (payload: IncomePayload) =>
      isEditing ? api.patch(`/incomes/${income!.uid}`, payload) : api.post('/incomes', payload),
    onSuccess: onSuccess(isEditing ? 'Income updated' : 'Income added'),
    onError,
  });

  const save = (form: IncomeForm, frequency: IncomeFrequency, budgetId: string) =>
    saveMutation.mutateAsync({
      name: form.name,
      // The form schema has already rejected anything that is not whole naira.
      amount: parseNaira(form.amount) ?? 0,
      date: form.date,
      frequency,
      budgetId: budgetId || null,
    });

  return { isEditing, save, isSaving: saveMutation.isPending };
}
