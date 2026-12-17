"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import BottomDrawer from "@/components/ui/BottomDrawer";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import { addIncomeSchema } from "@/lib/form-schemas";
import { formatNairaInput, moneyInputProps } from "@/lib/money";
import { Income, IncomeFrequency } from "@/types/budget";
import BudgetSelect, {
  budgetDateProblem,
} from "@/features/entries/components/BudgetSelect";
import FrequencyToggle from "@/features/entries/components/FrequencyToggle";
import { useBudgetOptions } from "@/features/entries/hooks/useEntries";
import { entryDateValue, formatNaira, localToday } from "@/lib/format";
import useAddIncome, { IncomeForm } from "../hooks/useAddIncome";

interface Props {
  show: boolean;
  setShow: (show: boolean) => void;
  income?: Income | null;
  defaultBudgetId?: string;
  defaultDate?: string;
}

export default function AddIncomeDrawer({
  show,
  setShow,
  income,
  defaultBudgetId = "",
  defaultDate,
}: Props) {
  const { isEditing, save, isSaving } = useAddIncome({ setShow, income });
  const { budgets, isLoading: isLoadingBudgets } = useBudgetOptions();
  const [frequency, setFrequency] = useState<IncomeFrequency>(
    income?.frequency ?? "regular",
  );
  const [budgetId, setBudgetId] = useState<string>(
    income ? (income.budget?.uid ?? "") : defaultBudgetId,
  );

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<IncomeForm>({
    defaultValues: {
      name: income?.name ?? "",
      amount: income ? formatNaira(income.amount) : "",
      date: income
        ? entryDateValue(income.date)
        : (defaultDate ?? localToday()),
    },
    resolver: yupResolver(addIncomeSchema),
  });
  const date = watch("date");
  const dateProblem = budgetDateProblem(budgetId, date, budgets);

  const onSubmit = handleSubmit(async (form) => {
    if (dateProblem) return;
    await save(form, frequency, budgetId);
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
            loading={isSaving}
            disabled={!!dateProblem}
            onClick={onSubmit}
            type="submit"
          >
            {isEditing ? "Save changes" : "Save"}
          </Button>
        }
        label={isEditing ? "Edit Income" : "Add Income"}
        back={false}
        show={show}
        close={true}
        onClose={() => setShow(false)}
      >
        <form className="space-y-6" id="income-form" onSubmit={onSubmit}>
          <Input
            label="Name of income"
            inputName="name"
            type="text"
            placeholder="e.g. Salary"
            {...register("name")}
            error={errors?.name?.message}
          />
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              label="Amount (whole naira)"
              inputName="amount"
              type="text"
              placeholder="e.g. ₦50,000"
              {...register("amount")}
              {...moneyInputProps}
              onChange={formatNairaInput}
              error={errors?.amount?.message}
            />
            <Input
              label="Date"
              inputName="date"
              type="date"
              placeholder=""
              {...register("date")}
              error={errors?.date?.message}
            />
          </div>
          <FrequencyToggle value={frequency} onChange={setFrequency} />
          <BudgetSelect
            value={budgetId}
            onChange={setBudgetId}
            date={date}
            budgets={budgets}
            isLoading={isLoadingBudgets}
          />
        </form>
      </BottomDrawer>
    </motion.div>
  );
}
