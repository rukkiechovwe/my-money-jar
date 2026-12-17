import { BudgetCategory, Expense } from "@/types/budget";
import api from "@/lib/api-client";
import { parseNaira } from "@/lib/money";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { refreshMoneyQueries } from "@/features/entries/hooks/useEntries";
import { apiErrorMessage } from "@/lib/errors";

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
  const [showCategoriesDrawer, setShowCategoriesDrawer] =
    useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] =
    useState<BudgetCategory | null>(null);

  useEffect(() => {
    if (selectedCategory || categories.length === 0) return;
    const initial = expense
      ? categories.find((c) => c.uid === expense.category.uid)
      : categories[0];
    setSelectedCategory(initial ?? categories[0]);
  }, [categories, expense, selectedCategory]);

  const refreshBudget = () => refreshMoneyQueries(queryClient);

  const onError = (error: AxiosError<{ message: string }>) => {
    toast.error(apiErrorMessage(error, "Could not save expense"));
  };

  const addManualExpenseMutation = useMutation({
    mutationFn: async (values: ExpensePayload) => api.post("/expenses", values),
    onSuccess: () => {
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
      toast.success("Expense updated");
      refreshBudget();
    },
    onError,
  });

  const save = async (data: ExpenseForm, budgetId: string) => {
    if (!selectedCategory) return;
    const payload = {
      ...data,
      budgetId: budgetId || null,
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
    isSaving:
      addManualExpenseMutation.isPending || editExpenseMutation.isPending,
  };
}
