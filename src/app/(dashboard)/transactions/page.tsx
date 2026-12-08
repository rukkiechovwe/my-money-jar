"use client";

import { Key, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Tab, Tabs } from "@nextui-org/react";
import { BsChevronDown, BsPlus } from "react-icons/bs";
import DashboardHeader from "@/app/_components/Header/DashboardHeader";
import DashboardWrapper from "@/app/_components/dashboardWrapper";
import ExpensesList from "@/app/_components/transactions/ExpensesList";
import IncomesList from "@/app/_components/transactions/IncomesList";
import PeriodPicker from "@/app/_components/transactions/PeriodPicker";
import SpendingAnalysis from "@/app/_components/transactions/SpendingAnalysis";
import SummaryTiles from "@/app/_components/transactions/SummaryTiles";
import useEntryForms from "@/app/_components/transactions/useEntryForms";
import {
  useBudgetOptions,
  useCategoryOptions,
  useSummary,
} from "@/app/_components/transactions/useEntries";
import {
  Period,
  defaultEntryDateFor,
  periodFilter,
  thisMonthPeriod,
} from "@/app/_components/transactions/format";
import { EntryFilter } from "@/app/types/budget";

type TabKey = "expenses" | "income" | "analysis";

type FilterSelectProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
};

const FilterSelect = ({
  label,
  value,
  onChange,
  options,
}: FilterSelectProps) => (
  <label className="relative block">
    <span className="sr-only">{label}</span>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="appearance-none bg-white border border-gray-200 rounded-xl text-sm text-gray-700 py-2 pl-3 pr-8 w-full sm:w-auto max-w-[14rem] truncate"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
    <BsChevronDown
      size={12}
      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
    />
  </label>
);

/**
 * Normal expense tracking: every income and expense for a month or a custom
 * period, whether or not it is in a budget. Filters narrow it to one budget, no budget, or one category.
 */
export default function TransactionsPage() {
  const [tab, setTab] = useState<TabKey>("expenses");
  const [period, setPeriod] = useState<Period>(thisMonthPeriod);
  const [budgetId, setBudgetId] = useState<string>(""); // '' all, 'none', or an id
  const [categoryId, setCategoryId] = useState<string>("");

  const { budgets } = useBudgetOptions();
  const { categories } = useCategoryOptions();

  const filter = useMemo<EntryFilter>(
    () => ({ ...periodFilter(period), budgetId: budgetId || undefined }),
    [period, budgetId],
  );
  const expenseFilter = useMemo<EntryFilter>(
    () => ({ ...filter, categoryId: categoryId || undefined }),
    [filter, categoryId],
  );
  const { summary, isLoading: isLoadingSummary } = useSummary(filter);

  // New entries: in the chosen budget if one is picked; dated today when today is
  // in the period being viewed, otherwise on the period's first day.
  const isOneBudget = !!budgetId && budgetId !== "none";
  const {
    forms,
    openAddExpense,
    openEditExpense,
    openAddIncome,
    openEditIncome,
  } = useEntryForms({
    defaultBudgetId: isOneBudget ? budgetId : "",
    defaultDate: defaultEntryDateFor(period),
  });

  const addAction =
    tab === "income"
      ? { label: "Add Income", onClick: openAddIncome }
      : { label: "Add Expense", onClick: openAddExpense };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <DashboardWrapper>
        <DashboardHeader
          headerTitle="Transactions"
          description="Budget & track your expenses easily."
          actions={
            <button
              onClick={addAction.onClick}
              className="flex items-center gap-1 bg-primary-600 hover:bg-primary-700 text-white font-medium text-xs sm:text-sm py-2 px-3 rounded-xl whitespace-nowrap"
            >
              <BsPlus size={18} /> {addAction.label}
            </button>
          }
        />

        <div className="space-y-section px-page">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-stack">
            <PeriodPicker period={period} onChange={setPeriod} />
            <div className="grid grid-cols-2 sm:flex gap-2">
              <FilterSelect
                label="Budget"
                value={budgetId}
                onChange={setBudgetId}
                options={[
                  { value: "", label: "All entries" },
                  { value: "none", label: "No budget" },
                  ...budgets.map((b) => ({ value: b.uid, label: b.name })),
                ]}
              />
              {tab !== "income" && (
                <FilterSelect
                  label="Category"
                  value={categoryId}
                  onChange={setCategoryId}
                  options={[
                    { value: "", label: "All categories" },
                    ...categories.map((c) => ({ value: c.uid, label: c.name })),
                  ]}
                />
              )}
            </div>
          </div>

          <SummaryTiles
            summary={summary}
            isLoading={isLoadingSummary}
            filter={filter}
          />
        </div>

        <div className="pt-section lg:px-page">
          <Tabs
            fullWidth
            className="px-4 lg:px-0"
            selectedKey={tab}
            onSelectionChange={(key: Key) => setTab(key as TabKey)}
            aria-label="Transactions"
          >
            <Tab key="expenses" title="Expenses" className="w-full p-0">
              <ExpensesList
                filter={expenseFilter}
                onEdit={openEditExpense}
                showBudget={!isOneBudget}
                emptyDescription="No expenses match this period and these filters."
              />
            </Tab>
            <Tab key="income" title="Income" className="w-full p-0">
              <IncomesList
                filter={filter}
                onEdit={openEditIncome}
                showBudget={!isOneBudget}
                emptyDescription="No income matches this period and these filters."
              />
            </Tab>
            <Tab key="analysis" title="Analysis" className="w-full p-0">
              <SpendingAnalysis
                filter={expenseFilter}
                totalIncome={summary.totalIncome}
              />
            </Tab>
          </Tabs>
        </div>
      </DashboardWrapper>

      {forms}
    </motion.div>
  );
}
