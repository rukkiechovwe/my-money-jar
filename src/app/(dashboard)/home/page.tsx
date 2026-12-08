"use client";

import { ReactNode, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { BsArrowDownLeft, BsArrowUpRight, BsWallet2 } from "react-icons/bs";
import { isWithinRange } from "@/lib/budget-math";
import DashboardHeader from "@/app/_components/Header/DashboardHeader";
import DashboardWrapper from "@/app/_components/dashboardWrapper";
import ActiveBudgets from "@/app/_components/budgetComponents/ActiveBudgets";
import CreateBudgetDrawer from "@/app/_components/drawers/CreateBudget";
import { useAuthStore } from "@/app/store/useAuthStore";
import { useBudgetStore } from "@/app/store/useBudgetStore";
import PeriodPicker from "@/app/_components/transactions/PeriodPicker";
import RecentTransactions from "@/app/_components/transactions/RecentTransactions";
import SummaryTiles from "@/app/_components/transactions/SummaryTiles";
import useEntryForms from "@/app/_components/transactions/useEntryForms";
import { useSummary } from "@/app/_components/transactions/useEntries";
import {
  Period,
  defaultEntryDateFor,
  localToday,
  periodFilter,
  thisMonthPeriod,
} from "@/app/_components/transactions/format";

type QuickAction = { label: string; icon: ReactNode; onClick: () => void };

/** A row of three buttons: icon and label side by side on desktop, stacked on phones. */
const QuickActions = ({ actions }: { actions: QuickAction[] }) => (
  <section aria-label="Quick actions" className="grid grid-cols-3 gap-stack">
    {actions.map((action) => (
      <button
        key={action.label}
        type="button"
        onClick={action.onClick}
        className="flex flex-col lg:flex-row items-center gap-2 lg:gap-3 rounded-2xl border border-gray-200 bg-white hover:bg-primary-50 hover:border-primary-200 transition-colors p-3 lg:p-card text-center lg:text-left text-xs sm:text-sm lg:text-base font-medium text-black-800"
      >
        <span
          className="size-10 shrink-0 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-lg"
          aria-hidden
        >
          {action.icon}
        </span>
        {action.label}
      </button>
    ))}
  </section>
);

const HomePage = () => {
  const { userData } = useAuthStore();
  const { budgets, isLoadingBudgets } = useBudgetStore();
  const [showCreateBudget, setShowCreateBudget] = useState<boolean>(false);

  const firstName = userData?.profile?.firstName;
  const [period, setPeriod] = useState<Period>(thisMonthPeriod);
  const filter = useMemo(() => periodFilter(period), [period]);
  const { summary, isLoading: isLoadingSummary } = useSummary(filter);
  const { forms, openAddExpense, openAddIncome } = useEntryForms({
    defaultDate: defaultEntryDateFor(period),
  });

  // Budgets running today.
  const today = localToday();
  const activeBudgets = budgets.filter((b) =>
    isWithinRange(today, b.startDate, b.endDate),
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <DashboardWrapper>
        <div className="relative w-full min-h-screen">
          <DashboardHeader
            headerTitle2={firstName ? `Hi ${firstName},` : "Hi there,"}
            headerTitle="Take the first step to financial freedom."
            description="Budget & track your expenses easily."
          />

          <div className="space-y-section px-page">
            {/* Totals for the chosen period */}
            <section className="space-y-4" aria-label="Totals">
              <PeriodPicker period={period} onChange={setPeriod} />
              <SummaryTiles
                summary={summary}
                isLoading={isLoadingSummary}
                filter={filter}
              />
            </section>

            <QuickActions
              actions={[
                {
                  label: "Create a budget",
                  icon: <BsWallet2 />,
                  onClick: () => setShowCreateBudget(true),
                },
                { label: "Add expense", icon: <BsArrowUpRight />, onClick: openAddExpense },
                { label: "Add income", icon: <BsArrowDownLeft />, onClick: openAddIncome },
              ]}
            />

            {/* Side by side on desktop, one under the other on smaller screens */}
            <div className="grid gap-section lg:grid-cols-2 items-start">
              <ActiveBudgets
                activeBudgets={activeBudgets}
                hasBudgets={budgets.length > 0}
                isLoading={isLoadingBudgets}
                onCreate={() => setShowCreateBudget(true)}
              />
              <RecentTransactions />
            </div>
          </div>
        </div>
      </DashboardWrapper>

      {forms}
      {showCreateBudget && (
        <CreateBudgetDrawer
          type="create"
          show={showCreateBudget}
          setShow={setShowCreateBudget}
        />
      )}
    </motion.div>
  );
};

export default HomePage;
