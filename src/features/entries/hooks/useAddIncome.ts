import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import toast from "react-hot-toast";
import api from "@/lib/api-client";
import { parseNaira } from "@/lib/money";
import { Income, IncomeFrequency } from "@/types/budget";
import { refreshMoneyQueries } from "@/features/entries/hooks/useEntries";
import { apiErrorMessage } from "@/lib/errors";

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
  budgetId: string | null;
}

export default function useAddIncome({
  setShow,
  income,
}: {
  setShow: (show: boolean) => void;
  income?: Income | null;
}) {
  const queryClient = useQueryClient();
  const isEditing = !!income;

  const onSuccess = (message: string) => () => {
    setShow(false);
    toast.success(message);
    refreshMoneyQueries(queryClient);
  };
  const onError = (error: AxiosError<{ message: string }>) => {
    toast.error(apiErrorMessage(error, "Could not save the income"));
  };

  const saveMutation = useMutation({
    mutationFn: async (payload: IncomePayload) =>
      isEditing
        ? api.patch(`/incomes/${income!.uid}`, payload)
        : api.post("/incomes", payload),
    onSuccess: onSuccess(isEditing ? "Income updated" : "Income added"),
    onError,
  });

  const save = (
    form: IncomeForm,
    frequency: IncomeFrequency,
    budgetId: string,
  ) =>
    saveMutation.mutateAsync({
      name: form.name,
      amount: parseNaira(form.amount) ?? 0,
      date: form.date,
      frequency,
      budgetId: budgetId || null,
    });

  return { isEditing, save, isSaving: saveMutation.isPending };
}
