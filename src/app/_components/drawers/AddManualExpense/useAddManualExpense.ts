import { BudgetCategory, Expense } from '@/app/types/budget';
import api from '@/app/utils/axiosInstance';
import { parseNaira } from '@/app/utils/money';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { refreshMoneyQueries } from '@/app/_components/transactions/useEntries';

export interface ExpenseForm {
  narration: string;
  amount: string;
  date: string;
}

interface ExpensePayload {
  narration: string;
  amount: number;
  date: string;
  categoryId: string;
  /** null: not in any budget. */
  budgetId: string | null;
}

export default function useAddManualExpense({
  setShow,
  categories,
  expense,
}: {
  setShow: (i: boolean) => void;
  categories: BudgetCategory[];
  expense?: Expense | null;
}) {
  const queryClient = useQueryClient();
  const isEditing = !!expense;

  const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);
  const [showCategoriesDrawer, setShowCategoriesDrawer] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<BudgetCategory | null>(null);

  // Pick the expense's own category when editing, otherwise the first one.
  useEffect(() => {
    if (selectedCategory || categories.length === 0) return;
    const initial = expense
      ? categories.find((c) => c.uid === expense.category.uid)
      : categories[0];
    setSelectedCategory(initial ?? categories[0]);
  }, [categories, expense, selectedCategory]);

  const refreshBudget = () => refreshMoneyQueries(queryClient);

  const onError = (error: AxiosError<{ message: string }>) => {
    toast.error(error?.response?.data?.message || 'Could not save expense');
  };

  const addManualExpenseMutation = useMutation({
    mutationFn: async (values: ExpensePayload) => api.post('/expenses', values),
    onSuccess: () => {
      // Show the result straight away; lists and totals refresh in the background.
      setShowSuccessModal(true);
      refreshBudget();
    },
    onError,
  });

  const editExpenseMutation = useMutation({
    mutationFn: async (values: ExpensePayload) =>
      api.patch(`/expenses/${expense?.uid}`, values),
    onSuccess: () => {
      setShow(false);
      toast.success('Expense updated');
      refreshBudget();
    },
    onError,
  });

  const save = async (data: ExpenseForm, budgetId: string) => {
    if (!selectedCategory) return;
    const payload = {
      ...data,
      budgetId: budgetId || null,
      // The form schema has already rejected anything that is not whole naira.
      amount: parseNaira(data.amount) ?? 0,
      categoryId: selectedCategory.uid,
    };
    if (isEditing) {
      await editExpenseMutation.mutateAsync(payload);
    } else {
      await addManualExpenseMutation.mutateAsync(payload);
    }
  };

  return {
    isEditing,
    save,
    showCategoriesDrawer,
    setShowCategoriesDrawer,
    selectedCategory,
    setSelectedCategory,
    showSuccessModal,
    handleCloseSuccessModal: () => {
      setShowSuccessModal(false);
      setShow(false);
    },
    isSaving: addManualExpenseMutation.isPending || editExpenseMutation.isPending,
  };
}
