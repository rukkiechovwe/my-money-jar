import { ReactNode } from "react";
import cn from "classnames";
import { useQuery } from "@tanstack/react-query";
import { BsPieChart } from "react-icons/bs";
import { Skeleton } from "@nextui-org/react";
import EmptyState from "@/components/ui/emptyState";
import ErrorState from "@/components/ui/errorState";
import api from "@/lib/api-client";
import { loadError } from "@/lib/errors";
import { formatEntryDate, formatNaira, localToday } from "@/lib/format";
import { ApiResponse } from "@/types/index";
import {
  BudgetInsights,
  EntryFilter,
  ExpenseDistribution,
} from "@/types/budget";
import { filterParams } from "../hooks/useEntries";
import SpendingOverTime from "./SpendingOverTime";

type Props = {
  path: string;
  params: EntryFilter;
  distributionFilter: EntryFilter;
  categoryName?: string;
};

const Card = ({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) => (
  <section className="border border-gray-200 bg-white rounded-3xl p-card space-y-4">
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-black-800 font-medium">{title}</h2>
      {aside}
    </div>
    {children}
  </section>
);

const Stat = ({
  label,
  value,
  valueClass,
  note,
}: {
  label: string;
  value: string;
  valueClass?: string;
  note: string;
}) => (
  <div className="border border-gray-200 bg-white rounded-3xl p-card space-y-1">
    <p className="text-sm text-gray-600">{label}</p>
    <p
      className={cn(
        "text-2xl font-bold tabular-nums tracking-tight truncate",
        valueClass ?? "text-black-900",
      )}
    >
      {value}
    </p>
    <p className="text-sm text-gray-500">{note}</p>
  </div>
);

const Bar = ({
  percent,
  className,
}: {
  percent: number;
  className: string;
}) => (
  <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
    <div
      className={cn("h-full rounded-full", className)}
      style={{ width: `${Math.min(percent, 100)}%` }}
    />
  </div>
);

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function Outlook({
  data,
  categoryName,
}: {
  data: BudgetInsights;
  categoryName?: string;
}) {
  const {
    status,
    safePerDay,
    daysLeft,
    projectedTotal,
    totalIncome,
    dailyAverage,
  } = data;
  const over = projectedTotal !== null ? projectedTotal - totalIncome : 0;

  const safe =
    status === "finished" || safePerDay === null
      ? { value: "—", note: "This period has ended" }
      : totalIncome === 0
        ? { value: "—", note: "Add income to see this" }
        : {
            value: formatNaira(safePerDay),
            note:
              status === "not-started"
                ? `For each of ${plural(daysLeft, "day")}`
                : `${plural(daysLeft, "day")} left, today included`,
          };

  const projected =
    categoryName && projectedTotal !== null && status !== "finished"
      ? {
          value: formatNaira(projectedTotal),
          note: `${categoryName} at ${formatNaira(dailyAverage)} a day`,
        }
      : projectedTotal === null
        ? { value: "—", note: "Shows once the period starts" }
        : status === "finished"
          ? {
              value: formatNaira(projectedTotal),
              note: `Spent in total, ${formatNaira(dailyAverage)} a day`,
            }
          : {
              value: formatNaira(projectedTotal),
              note:
                totalIncome === 0
                  ? `At ${formatNaira(dailyAverage)} a day`
                  : over > 0
                    ? `${formatNaira(over)} over income at this pace`
                    : `${formatNaira(-over)} under income at this pace`,
              valueClass:
                totalIncome > 0 && over > 0 ? "text-red-600" : undefined,
            };

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-stack",
        !categoryName && "sm:grid-cols-2",
      )}
    >
      {!categoryName && (
        <Stat
          label="Safe to spend per day"
          value={safe.value}
          note={safe.note}
        />
      )}
      <Stat
        label={status === "finished" ? "Total spent" : "Projected total"}
        value={projected.value}
        valueClass={
          "valueClass" in projected ? projected.valueClass : undefined
        }
        note={projected.note}
      />
    </div>
  );
}

function Pace({ data }: { data: BudgetInsights }) {
  const {
    status,
    daysElapsed,
    daysTotal,
    timePercent,
    spentPercent,
    totalIncome,
    projectedTotal,
  } = data;
  const headingOver = projectedTotal !== null && projectedTotal > totalIncome;
  const verdict =
    totalIncome === 0
      ? null
      : status === "not-started"
        ? null
        : spentPercent > 100
          ? { text: "Over your income", className: "text-red-600" }
          : status === "finished"
            ? { text: "Finished within income", className: "text-success-600" }
            : headingOver
              ? {
                  text: "Spending faster than time",
                  className: "text-warning-600",
                }
              : { text: "On track", className: "text-success-600" };

  const timeLabel =
    status === "not-started"
      ? `Starts soon, ${plural(daysTotal, "day")} long`
      : status === "finished"
        ? `All ${plural(daysTotal, "day")} gone`
        : `Day ${daysElapsed} of ${daysTotal}`;

  return (
    <Card
      title="Pace"
      aside={
        verdict && (
          <span className={cn("text-sm", verdict.className)}>
            {verdict.text}
          </span>
        )
      }
    >
      <div className="space-y-1.5">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Time gone</span>
          <span>
            {timeLabel} · {Math.round(timePercent)}%
          </span>
        </div>
        <Bar percent={timePercent} className="bg-gray-400" />
      </div>
      <div className="space-y-1.5">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Income spent</span>
          <span className={cn(spentPercent > 100 && "text-red-600")}>
            {totalIncome === 0
              ? "No income yet"
              : `${Math.round(spentPercent)}%`}
          </span>
        </div>
        <Bar
          percent={spentPercent}
          className={spentPercent > 100 ? "bg-red-500" : "bg-primary-600"}
        />
      </div>
    </Card>
  );
}

function ByCategory({ filter }: { filter: EntryFilter }) {
  const query = useQuery({
    queryKey: ["distribution", filter],
    queryFn: async () =>
      (
        await api.get<ApiResponse<ExpenseDistribution>>(
          `/expenses/distribution?${filterParams(filter)}`,
        )
      ).data.data,
  });
  const failed = loadError(query);
  const rows = query.data?.distributions ?? [];

  return (
    <Card title="By category">
      {query.isLoading ? (
        <Skeleton className="h-24 rounded-xl" />
      ) : failed.failed ? (
        <ErrorState
          what="your spending by category"
          error={failed.error}
          onRetry={failed.retry}
          isRetrying={failed.isRetrying}
        />
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => (
            <li key={row.uid} className="space-y-1.5 text-sm">
              <div className="flex justify-between gap-2">
                <span className="flex items-center gap-2 text-[#474747] font-medium min-w-0">
                  <span
                    className="inline-block size-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: row.color }}
                  />
                  <span className="truncate">{row.name}</span>
                </span>
                <span className="text-gray-600 tabular-nums shrink-0">
                  {formatNaira(row.amount)} · {Math.round(row.percentage)}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${row.percentage}%`,
                    backgroundColor: row.color,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function BiggestExpenses({ data }: { data: BudgetInsights }) {
  return (
    <Card title="Biggest expenses">
      <ul className="divide-y divide-gray-100 text-sm">
        {data.topExpenses.map((e) => (
          <li key={e.id} className="flex justify-between gap-3 py-2 first:pt-0">
            <div className="min-w-0">
              <p className="text-[#474747] font-medium truncate">
                {e.narration}
              </p>
              <p className="text-xs text-gray-500">
                {e.category.name} · {formatEntryDate(e.date)}
              </p>
            </div>
            <p className="text-[#474747] font-medium tabular-nums shrink-0">
              {formatNaira(e.amount)}
            </p>
          </li>
        ))}
      </ul>
      {data.busiestWeekday && (
        <p className="text-sm text-gray-500">
          You spend most on {data.busiestWeekday.day}s (
          {formatNaira(data.busiestWeekday.amount)} so far).
        </p>
      )}
    </Card>
  );
}

/**
 * The Analysis tab on the budget page and the Transactions page: outlook, pace,
 * spending over time, by category and biggest expenses. Follows the page's dates and filters.
 */
export default function AnalysisTab({
  path,
  params,
  distributionFilter,
  categoryName,
}: Props) {
  const today = localToday();
  const query = useQuery({
    queryKey: ["insights", path, params, today],
    queryFn: async () =>
      (
        await api.get<ApiResponse<BudgetInsights>>(
          `${path}?${filterParams(params, { today })}`,
        )
      ).data.data,
  });
  const failed = loadError(query);
  const data = query.data;

  return (
    <div className="space-y-section bg-gray-100 p-card">
      {query.isLoading ? (
        <div className="space-y-stack">
          <Skeleton className="h-28 rounded-3xl" />
          <Skeleton className="h-40 rounded-3xl" />
          <Skeleton className="h-56 rounded-3xl" />
        </div>
      ) : failed.failed || !data ? (
        <div className="border border-gray-200 bg-white rounded-3xl p-card">
          <ErrorState
            what="this analysis"
            error={failed.error}
            onRetry={failed.retry}
            isRetrying={failed.isRetrying}
          />
        </div>
      ) : (
        <>
          <Outlook data={data} categoryName={categoryName} />
          {!categoryName && <Pace data={data} />}
          {data.totalExpense === 0 ? (
            <div className="border border-gray-200 bg-white rounded-3xl p-card">
              <EmptyState
                icon={<BsPieChart />}
                title="Nothing to analyse yet"
                description="Add expenses to see when and where your money goes."
              />
            </div>
          ) : (
            <>
              <Card title="Spending over time">
                <SpendingOverTime
                  {...data}
                  totalIncome={categoryName ? 0 : data.totalIncome}
                />
              </Card>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-section">
                <ByCategory filter={distributionFilter} />
                <BiggestExpenses data={data} />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
