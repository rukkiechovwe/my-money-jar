"use client";
import dynamic from "next/dynamic";
import DrawerLoading from "@/components/ui/DrawerLoading";

import { ReactNode, useMemo, useState } from "react";
import { BsArrowDownLeft, BsArrowUpRight, BsWallet2 } from "react-icons/bs";
import { isWithinRange } from "@/lib/budget-math";
import DashboardHeader from "@/components/layout/DashboardHeader";
import DashboardWrapper from "@/components/layout/dashboardWrapper";
import ActiveBudgets from "@/features/budgets/components/ActiveBudgets";
import { useAuthStore } from "@/features/auth/useAuthStore";
import PeriodPicker from "@/features/entries/components/PeriodPicker";
import RecentTransactions from "@/features/entries/components/RecentTransactions";
import SummaryTiles from "@/features/entries/components/SummaryTiles";
import useEntryForms from "@/features/entries/hooks/useEntryForms";
import {
  useBudgetOptions,
  useSummary,
} from "@/features/entries/hooks/useEntries";
import {
  Period,
  defaultEntryDateFor,
  localToday,
  periodFilter,
  thisMonthPeriod,
} from "@/lib/format";

const CreateBudgetDrawer = dynamic(() => import("@/features/budgets/components/CreateBudgetDrawer"), {
  ssr: false,
  loading: () => <DrawerLoading />,
});

type QuickAction = { label: string; icon: ReactNode; onClick: () => void };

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
  const {
    budgets,
    isLoading: isLoadingBudgets,
    loadError: budgetsError,
  } = useBudgetOptions();
  const [showCreateBudget, setShowCreateBudget] = useState<boolean>(false);

  const firstName = userData?.profile?.firstName;
  const [period, setPeriod] = useState<Period>(thisMonthPeriod);
  const filter = useMemo(() => periodFilter(period), [period]);
  const {
    summary,
    isLoading: isLoadingSummary,
    loadError: summaryError,
  } = useSummary(filter);
  const { forms, openAddExpense, openAddIncome } = useEntryForms({
    defaultDate: defaultEntryDateFor(period),
  });

  const today = localToday();
  const activeBudgets = budgets.filter((b) =>
    isWithinRange(today, b.startDate, b.endDate),
  );

  return (
    <div className="motion-safe:animate-fadeIn"
    >
      <DashboardWrapper>
        <div className="relative w-full min-h-screen">
          <DashboardHeader
            headerTitle2={firstName ? `Hi ${firstName},` : "Hi there,"}
            headerTitle="Take the first step to financial freedom."
            description="Budget & track your expenses easily."
          />

          <div className="space-y-section px-page">
            <section className="space-y-4" aria-label="Totals">
              <PeriodPicker period={period} onChange={setPeriod} />
              <SummaryTiles
                summary={summary}
                isLoading={isLoadingSummary}
                loadError={summaryError}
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
                {
                  label: "Add expense",
                  icon: <BsArrowUpRight />,
                  onClick: openAddExpense,
                },
                {
                  label: "Add income",
                  icon: <BsArrowDownLeft />,
                  onClick: openAddIncome,
                },
              ]}
            />

            <div className="grid gap-section lg:grid-cols-2 items-start">
              <ActiveBudgets
                activeBudgets={activeBudgets}
                hasBudgets={budgets.length > 0}
                isLoading={isLoadingBudgets}
                loadError={budgetsError}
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
    </div>
  );
};

export default HomePage;
