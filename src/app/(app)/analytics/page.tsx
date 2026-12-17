"use client";
import { BsBarChartLine } from "react-icons/bs";
import { motion } from "framer-motion";

import DashboardHeader from "@/components/layout/DashboardHeader";
import DashboardWrapper from "@/components/layout/dashboardWrapper";
import Button from "@/components/ui/button";
import Link from "next/link";
import { useBudgetStore } from "@/features/budgets/useBudgetStore";
import { useAnalyticsStore } from "@/features/analytics/useAnalyticsStore";

const filters = [
  {
    name: "Planned budget vs Actual",
    link: "",
  },
  {
    name: "Top Expenses",
    link: "",
  },
  {
    name: "Best performing category",
    link: "",
  },
  {
    name: "Subscriptions",
    link: "",
  },
  {
    name: "Worst performing category",
    link: "",
  },
  {
    name: "Spending trends",
    link: "",
  },
  {
    name: "Left to spend",
    link: "",
  },
  {
    name: "Overspending",
    link: "",
  },
  {
    name: "Income to Expense ratio",
    link: "",
  },
];

export default function Page() {
  const { budgets, isLoadingBudgets } = useBudgetStore();
  const { setSelectedBudgetId } = useAnalyticsStore();

  const handleBudgetChange = (selectedUid: string) => {
    const budget = budgets.find((budget) => budget.uid === selectedUid);
    setSelectedBudgetId(budget?.uid || "");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <DashboardWrapper>
        <DashboardHeader
          headerTitle="Analytics"
          description="Budget & track your expenses easily."
          budgets={budgets}
          handleBudgetChange={handleBudgetChange}
          isLoadingBudgets={isLoadingBudgets}
        />
        <div className="px-6 pb-8 space-y-8">
          <div className="relative">
            <div className="absolute inset-0 -top-2 bg-accent-500 rounded-3xl w-[92%] mx-auto" />
            <div className="absolute inset-0 -top-1 bg-primary-300 rounded-3xl w-[96%] mx-auto" />
            <div
              style={{
                background:
                  "radial-gradient(163.31% 501.24% at 36.22% 30.66%, #7544D4 0%, #C09FFF 100%)",
              }}
              className="py-5 px-6 rounded-[32px] text-white relative z-10"
            >
              <div className="space-y-4 text-white">
                <h3 className="text-[28px] sm:text-[32px] leading-8 sm:leading-9 font-bold">
                  What was your <br className="hidden sm:block" /> money up to
                  last week?
                </h3>
                <p className="">
                  See what your spending patterns looked like last week
                </p>
                <Link className="inline-block w-full" href="/analytics/summary">
                  <Button className="text-black-900 bg-white !font-bold">
                    Open weekly summary
                  </Button>
                </Link>
              </div>
              <span className="mx-auto my-4 size-28 rounded-full bg-white/20 text-white flex items-center justify-center">
                <BsBarChartLine size={48} />
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {filters.map((filter, index) => (
              <div
                key={filter.name}
                className="bg-gray-100 border border-gray-200 rounded-xl py-1.5 px-3 text-sm font-medium text-gray-800"
              >
                {filter.name}
              </div>
            ))}
          </div>
        </div>
      </DashboardWrapper>
    </motion.div>
  );
}
