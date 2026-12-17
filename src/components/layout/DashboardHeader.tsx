"use client";
import cn from "classnames";
import { ReactNode, useEffect, useState } from "react";
import { CircularProgress } from "@nextui-org/react";
import { useAuthStore } from "@/features/auth/useAuthStore";
import { Budget } from "@/types/budget";
import UserAvatar from "../ui/userAvatar";

interface DashboardHeaderProp {
  title?: string;
  headerTitle: string;
  headerTitle2?: string;
  headerTitleClass?: string;
  description: string;
  /** Extra content in the top bar, on the right (e.g. an action button). */
  actions?: ReactNode;
  children?: ReactNode;
  isLoadingBudgets?: boolean;
  budgets?: Budget[];
  handleBudgetChange?: (value: string) => void;
}

const DashboardHeader = ({
  title,
  headerTitle,
  headerTitle2,
  headerTitleClass,
  description,
  actions,
  children,
  isLoadingBudgets,
  budgets,
  handleBudgetChange,
}: DashboardHeaderProp) => {
  const [scrolled, setScrolled] = useState<boolean>(false);
  const { userData } = useAuthStore();
  const profile = userData?.profile;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="px-page py-10">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          {headerTitle2 && (
            <h3 className="text-black-970 font-medium text-lg sm:text-xl">
              {headerTitle2}
            </h3>
          )}
          <h3
            className={cn(
              "text-xl sm:text-2xl lg:text-3xl font-bold",
              headerTitleClass,
            )}
          >
            {headerTitle}
          </h3>

          <p className="text-black-800 text-xs sm:text-sm">{description}</p>
        </div>
        {budgets && budgets.length > 0 && (
          <select
            name="budget"
            aria-label="Select budget"
            className="bg-gray-100 rounded-xl p-2 border-gray-200 border w-fit text-sm"
            id="budget"
            onChange={(e) =>
              handleBudgetChange && handleBudgetChange(e.target.value)
            }
            disabled={isLoadingBudgets}
          >
            {isLoadingBudgets ? (
              <option disabled>
                <CircularProgress size="sm" aria-label="Loading" />
              </option>
            ) : (
              budgets?.map((budget) => (
                <option key={budget.uid} value={budget.uid}>
                  {budget.name}
                </option>
              ))
            )}
          </select>
        )}

        {actions}
      </div>
    </div>
  );
};

export default DashboardHeader;
