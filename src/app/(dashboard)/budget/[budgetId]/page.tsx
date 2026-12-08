"use client";
import { Key, useMemo, useState } from "react";
import Link from "next/link";
import { Tab, Tabs } from "@nextui-org/react";
import { BsPlus } from "react-icons/bs";
import InnerPageHeader from "@/app/_components/Header/innerPageHeader";
import Button from "@/app/_components/button";
import ExpensesList from "@/app/_components/transactions/ExpensesList";
import IncomesList from "@/app/_components/transactions/IncomesList";
import { Icons } from "@/app/icons";
import SpendingAnalysis from "@/app/_components/transactions/SpendingAnalysis";
import useEntryForms from "@/app/_components/transactions/useEntryForms";
import BottomButton from "./_components/bottomButton";
import useBudgetById from "./useBudgetById";

type TabKey = "expenses" | "income" | "analysis";

const Page = ({ params }: { params: { budgetId: string } }) => {
  const { budgetDetails, defaultEntryDate, budgetStats } = useBudgetById({
    budgetId: params.budgetId,
  });
  const { forms, openAddExpense, openEditExpense, openAddIncome, openEditIncome } = useEntryForms({
    defaultBudgetId: params.budgetId,
    defaultDate: defaultEntryDate,
  });

  const [tab, setTab] = useState<TabKey>("expenses");
  // Both lists show only this budget's entries.
  const filter = useMemo(() => ({ budgetId: params.budgetId }), [params.budgetId]);

  // The add button follows the open tab: income on the Income tab, otherwise expense.
  const addAction =
    tab === "income"
      ? { label: "Add Income", onClick: openAddIncome }
      : { label: "Add Expense", onClick: openAddExpense };

  return (
    <div className="space-y-4 lg:space-y-section pb-[120px] lg:pb-10 lg:pt-4">
      <InnerPageHeader link="/budgets" title={budgetDetails?.name || ""}>
        <div className="flex items-center gap-2">
          <button
            onClick={addAction.onClick}
            className="hidden lg:inline-flex items-center gap-1 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-xl"
          >
            <BsPlus size={18} /> {addAction.label}
          </button>
          <Link
            href={`/budget/${params.budgetId}/settings`}
            aria-label="Budget settings"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-gray-100 text-gray-600"
          >
            {Icons.settings}
          </Link>
        </div>
      </InnerPageHeader>

      <div className="lg:px-page min-w-0">
        <Tabs
          fullWidth
          className="px-4 lg:px-0"
          selectedKey={tab}
          onSelectionChange={(key: Key) => setTab(key as TabKey)}
          aria-label="Budget sections"
        >
          <Tab key="expenses" title="Expenses" className="w-full p-0">
            <ExpensesList filter={filter} onEdit={openEditExpense} />
          </Tab>
          <Tab key="income" title="Income" className="w-full p-0">
            <IncomesList filter={filter} onEdit={openEditIncome} />
          </Tab>
          <Tab key="analysis" title="Analysis" className="w-full p-0">
            <SpendingAnalysis filter={filter} totalIncome={budgetStats.totalIncome} />
          </Tab>
        </Tabs>
      </div>

      <BottomButton>
        <Button onClick={addAction.onClick}>{addAction.label}</Button>
      </BottomButton>

      {forms}
    </div>
  );
};

export default Page;
