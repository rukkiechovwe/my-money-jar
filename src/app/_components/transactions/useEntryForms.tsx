import { useState } from 'react';
import AddManualExpenseDrawer from '@/app/_components/drawers/AddManualExpense';
import AddIncomeDrawer from '@/app/_components/drawers/AddIncome';
import { Expense, Income } from '@/app/types/budget';
import { useCategoryOptions } from './useEntries';

type Options = {
  /** Budget selected when adding. Empty for no budget. */
  defaultBudgetId?: string;
  /** Date used when adding. Defaults to today. */
  defaultDate?: string;
};

/**
 * Add/edit forms for income and expenses, shared by Home, Transactions and the
 * budget page. Render `forms` once on the page and call the open functions.
 */
export default function useEntryForms({ defaultBudgetId = '', defaultDate }: Options = {}) {
  const { categories, isLoading: isLoadingCategories } = useCategoryOptions();
  const [expenseForm, setExpenseForm] = useState<{ open: boolean; expense: Expense | null }>({
    open: false,
    expense: null,
  });
  const [incomeForm, setIncomeForm] = useState<{ open: boolean; income: Income | null }>({
    open: false,
    income: null,
  });

  const forms = (
    <>
      {expenseForm.open && (
        <AddManualExpenseDrawer
          key={expenseForm.expense?.uid ?? 'new'}
          show
          setShow={(open) => setExpenseForm((f) => ({ ...f, open }))}
          categories={categories}
          isLoadingCategories={isLoadingCategories}
          expense={expenseForm.expense}
          defaultBudgetId={defaultBudgetId}
          defaultDate={defaultDate}
        />
      )}
      {incomeForm.open && (
        <AddIncomeDrawer
          key={incomeForm.income?.uid ?? 'new'}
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
    openEditExpense: (expense: Expense) => setExpenseForm({ open: true, expense }),
    openAddIncome: () => setIncomeForm({ open: true, income: null }),
    openEditIncome: (income: Income) => setIncomeForm({ open: true, income }),
  };
}
