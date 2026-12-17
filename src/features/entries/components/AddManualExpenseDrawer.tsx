import { useState } from "react";
import { motion } from "framer-motion";
import BottomDrawer from "@/components/ui/BottomDrawer";
import { useForm } from "react-hook-form";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { formatNairaInput, moneyInputProps } from "@/lib/money";
import SelectCategoryDrawer from "@/features/categories/components/SelectCategoryDrawer";
import { BudgetCategory, Expense } from "@/types/budget";
import CategorySelectInput from "@/features/categories/components/categorySelectInput";
import useAddManualExpense, { ExpenseForm } from "../hooks/useAddManualExpense";
import { addManualExpenseSchema } from "@/lib/form-schemas";
import { yupResolver } from "@hookform/resolvers/yup";
import SuccessfulModal from "@/components/ui/SuccessfulModal";
import BudgetSelect, {
  budgetDateProblem,
} from "@/features/entries/components/BudgetSelect";
import { useBudgetOptions } from "@/features/entries/hooks/useEntries";
import { entryDateValue, formatNaira, localToday } from "@/lib/format";

interface Props {
  setShow: (i: boolean) => void;
  show: boolean;
  categories: BudgetCategory[];
  isLoadingCategories: boolean;
  expense?: Expense | null;
  defaultBudgetId?: string;
  defaultDate?: string;
}

const AddManualExpenseDrawer = ({
  setShow,
  show,
  categories,
  isLoadingCategories,
  expense,
  defaultBudgetId = "",
  defaultDate,
}: Props) => {
  const {
    isEditing,
    save,
    showCategoriesDrawer,
    setShowCategoriesDrawer,
    selectedCategory,
    setSelectedCategory,
    showSuccessModal,
    handleCloseSuccessModal,
    isSaving,
  } = useAddManualExpense({ setShow, categories, expense });
  const { budgets, isLoading: isLoadingBudgets } = useBudgetOptions();
  const [budgetId, setBudgetId] = useState<string>(
    expense ? (expense.budget?.uid ?? "") : defaultBudgetId,
  );

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ExpenseForm>({
    defaultValues: {
      narration: expense?.narration ?? "",
      amount: expense ? formatNaira(expense.amount) : "",
      date: expense
        ? entryDateValue(expense.date)
        : (defaultDate ?? localToday()),
    },
    resolver: yupResolver(addManualExpenseSchema),
  });
  const date = watch("date");
  const dateProblem = budgetDateProblem(budgetId, date, budgets);

  const onSubmit = handleSubmit(async (form) => {
    if (dateProblem) return;
    await save(form, budgetId);
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 90 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="h-[100dvh] w-full z-[40] inset-0 fixed bg-[#1c1c1c73] md:flex md:items-center md:justify-center md:p-6"
    >
      <BottomDrawer
        footer={
          <Button
            disabled={!selectedCategory || !!dateProblem}
            onClick={onSubmit}
            loading={isSaving}
            type="submit"
          >
            {isEditing ? "Save changes" : "Save"}
          </Button>
        }
        label={isEditing ? "Edit Expense" : "Add Expense"}
        back={false}
        show={show}
        close={true}
        onClose={() => setShow(false)}
      >
        <form className="space-y-6" id="expense-form" onSubmit={onSubmit}>
          <Input
            label="What did you spend on?"
            inputName="narration"
            type="text"
            placeholder="e.g. Groceries"
            {...register("narration")}
            error={errors?.narration?.message}
          />
          <Input
            label="Amount (whole naira)"
            inputName="amount"
            type="text"
            placeholder="e.g ₦5,000"
            {...register("amount")}
            {...moneyInputProps}
            onChange={formatNairaInput}
            error={errors?.amount?.message}
          />
          <div className="flex items-center gap-3">
            <Input
              label="Date"
              inputName="date"
              type="date"
              placeholder=""
              {...register("date")}
              error={errors?.date?.message}
              className="!w-1/2"
            />
            <CategorySelectInput
              setShowCategoriesDrawer={setShowCategoriesDrawer}
              category={selectedCategory}
            />
          </div>
          <BudgetSelect
            value={budgetId}
            onChange={setBudgetId}
            date={date}
            budgets={budgets}
            isLoading={isLoadingBudgets}
          />

          {showCategoriesDrawer && (
            <SelectCategoryDrawer
              show={showCategoriesDrawer}
              setShow={setShowCategoriesDrawer}
              categories={categories}
              isLoading={isLoadingCategories}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
            />
          )}

          <SuccessfulModal
            isOpen={showSuccessModal}
            onClose={handleCloseSuccessModal}
            title="Expense added"
          />
        </form>
      </BottomDrawer>
    </motion.div>
  );
};

export default AddManualExpenseDrawer;
