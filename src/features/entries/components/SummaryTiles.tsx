import { ReactNode } from "react";
import cn from "classnames";
import { Skeleton } from "@nextui-org/react";
import { NEAR_LIMIT_RATIO, percentOf } from "@/lib/budget-math";
import { BudgetStats, EntryFilter } from "@/types/budget";
import { formatNaira } from "@/lib/format";
import { LoadError } from "@/lib/errors";
import ErrorState from "@/components/ui/errorState";
import { useEntryCount } from "../hooks/useEntries";

type Props = {
  summary: BudgetStats;
  isLoading: boolean;
  loadError: LoadError;
  filter: EntryFilter;
};

type CardProps = {
  label: string;
  amount: ReactNode;
  amountClass?: string;
  isLoading: boolean;
  children: ReactNode;
};

const AmountCard = ({
  label,
  amount,
  amountClass,
  isLoading,
  children,
}: CardProps) => (
  <div className="snap-start shrink-0 w-[78%] sm:w-[60%] md:w-auto rounded-2xl border border-gray-200 bg-gradient-to-b from-primary-50/70 to-white to-60% shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-card space-y-3">
    <p className="text-sm text-gray-600">{label}</p>
    {isLoading ? (
      <Skeleton className="h-8 lg:h-9 xl:h-11 w-36 rounded-lg" />
    ) : (
      <p
        className={cn(
          "text-2xl lg:text-3xl xl:text-4xl font-bold tabular-nums tracking-tight truncate",
          amountClass ?? "text-black-900",
        )}
      >
        {amount}
      </p>
    )}
    <div className="text-sm text-gray-500 min-h-[1.25rem]">
      {isLoading ? null : children}
    </div>
  </div>
);

export default function SummaryTiles({
  summary,
  isLoading,
  loadError,
  filter,
}: Props) {
  const {
    count: incomeCount,
    isLoading: isCounting,
    loadError: countError,
  } = useEntryCount("incomes", filter);
  const { totalIncome, totalExpense, amountLeft } = summary;

  const usedPercent = percentOf(totalExpense, totalIncome);
  const isNearLimit =
    totalIncome > 0 && totalExpense >= totalIncome * NEAR_LIMIT_RATIO;
  const leftClass =
    amountLeft < 0
      ? "text-red-600"
      : amountLeft > 0
        ? "text-success-500"
        : "text-black-900";

  if (loadError.failed || countError.failed) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-card">
        <ErrorState
          what="your totals"
          error={loadError.failed ? loadError.error : countError.error}
          onRetry={() => {
            if (loadError.failed) loadError.retry();
            if (countError.failed) countError.retry();
          }}
          isRetrying={loadError.isRetrying || countError.isRetrying}
        />
      </div>
    );
  }

  return (
    <div className="-mx-page px-page md:mx-0 md:px-0 flex md:grid md:grid-cols-3 gap-stack overflow-x-auto md:overflow-visible snap-x snap-mandatory scroll-px-page pb-1 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <AmountCard
        label="Your income"
        amount={formatNaira(totalIncome)}
        isLoading={isLoading || isCounting}
      >
        {incomeCount === 0
          ? "Nothing added yet"
          : `From ${incomeCount} ${incomeCount === 1 ? "entry" : "entries"}`}
      </AmountCard>

      <AmountCard
        label="Money spent"
        amount={formatNaira(totalExpense)}
        isLoading={isLoading}
      >
        {totalIncome > 0 ? (
          <div className="space-y-2">
            <div
              className="h-2 rounded-full bg-gray-200 overflow-hidden"
              role="progressbar"
              aria-label="Share of income spent"
              aria-valuenow={Math.round(usedPercent)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={cn(
                  "h-full rounded-full",
                  isNearLimit ? "bg-red-500" : "bg-primary-600",
                )}
                style={{ width: `${Math.min(usedPercent, 100)}%` }}
              />
            </div>
            <p className={cn(usedPercent > 100 && "text-red-600")}>
              {Math.round(usedPercent)}% of your income
            </p>
          </div>
        ) : (
          "No income to compare with yet"
        )}
      </AmountCard>

      <AmountCard
        label="Money left"
        amount={`${amountLeft < 0 ? "-" : ""}${formatNaira(Math.abs(amountLeft))}`}
        amountClass={leftClass}
        isLoading={isLoading}
      >
        {totalIncome > 0
          ? `Of ${formatNaira(totalIncome)} income`
          : "Add income to see what is left"}
      </AmountCard>
    </div>
  );
}
