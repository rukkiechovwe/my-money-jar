import dynamic from "next/dynamic";
import DrawerLoading from "@/components/ui/DrawerLoading";
import { ComponentProps, useState } from "react";
import { Expense, Income } from "@/types/budget";
import { useCategoryOptions } from "./useEntries";

const AddManualExpenseDrawer = dynamic(() => import("@/features/entries/components/AddManualExpenseDrawer"), {
  ssr: false,
  loading: () => <DrawerLoading />,
});

const AddIncomeDrawer = dynamic(() => import("@/features/entries/components/AddIncomeDrawer"), {
  ssr: false,
  loading: () => <DrawerLoading />,
});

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
