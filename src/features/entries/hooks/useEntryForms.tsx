import { ComponentProps, useState } from "react";
import AddManualExpenseDrawer from "@/features/entries/components/AddManualExpenseDrawer";
import AddIncomeDrawer from "@/features/entries/components/AddIncomeDrawer";
import { Expense, Income } from "@/types/budget";
import { useCategoryOptions } from "./useEntries";

type ExpenseFormProps = Omit<
  ComponentProps<typeof AddManualExpenseDrawer>,
  "categories" | "isLoadingCategories"
>;

function ExpenseForm(props: ExpenseFormProps) {
  const { categories, isLoading } = useCategoryOptions();
  return (
    <AddManualExpenseDrawer
      {...props}
      categories={categories}
      isLoadingCategories={isLoading}
    />
  );
}

type Options = {
  defaultBudgetId?: string;
  defaultDate?: string;
};

export default function useEntryForms({
  defaultBudgetId = "",
  defaultDate,
}: Options = {}) {
  const [expenseForm, setExpenseForm] = useState<{
    open: boolean;
    expense: Expense | null;
  }>({
    open: false,
    expense: null,
  });
  const [incomeForm, setIncomeForm] = useState<{
    open: boolean;
    income: Income | null;
  }>({
    open: false,
    income: null,
  });

  const forms = (
    <>
      {expenseForm.open && (
        <ExpenseForm
          key={expenseForm.expense?.uid ?? "new"}
          show
          setShow={(open) => setExpenseForm((f) => ({ ...f, open }))}
          expense={expenseForm.expense}
          defaultBudgetId={defaultBudgetId}
          defaultDate={defaultDate}
        />
      )}
      {incomeForm.open && (
        <AddIncomeDrawer
          key={incomeForm.income?.uid ?? "new"}
          show
          setShow={(open) => setIncomeForm((f) => ({ ...f, open }))}
          income={incomeForm.income}
          defaultBudgetId={defaultBudgetId}
          defaultDate={defaultDate}
        />
      )}
    </>
  );

  return {
    forms,
    openAddExpense: () => setExpenseForm({ open: true, expense: null }),
    openEditExpense: (expense: Expense) =>
      setExpenseForm({ open: true, expense }),
    openAddIncome: () => setIncomeForm({ open: true, income: null }),
    openEditIncome: (income: Income) => setIncomeForm({ open: true, income }),
  };
}
