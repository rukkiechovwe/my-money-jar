import Link from "next/link";
import cn from "classnames";
import { BsArrowDownLeft, BsArrowUpRight, BsReceipt } from "react-icons/bs";
import EmptyState from "@/components/ui/emptyState";
import ErrorState from "@/components/ui/errorState";
import Loader from "@/components/ui/loader";
import { formatEntryDate, formatNaira } from "@/lib/format";
import { useExpenses, useIncomes } from "../hooks/useEntries";

const NO_FILTER = {};

type Row = {
  key: string;
  kind: "income" | "expense";
  name: string;
  detail: string;
  amount: number;
  date: string;
  createdOrder: number;
};

export default function RecentTransactions({ limit = 5 }: { limit?: number }) {
  const expenses = useExpenses(NO_FILTER, limit);
  const incomes = useIncomes(NO_FILTER, limit);

  const rows: Row[] = [
    ...expenses.items.map((e, i) => ({
      key: `e-${e.uid}`,
      kind: "expense" as const,
      name: e.narration,
      detail: e.budget
        ? `${e.category?.name} · ${e.budget.name}`
        : e.category?.name,
      amount: e.amount,
      date: e.date,
      createdOrder: i,
    })),
    ...incomes.items.map((income, i) => ({
      key: `i-${income.uid}`,
      kind: "income" as const,
      name: income.name,
      detail: income.budget ? `Income · ${income.budget.name}` : "Income",
      amount: income.amount,
      date: income.date,
      createdOrder: i,
    })),
  ]
    .sort(
      (a, b) => b.date.localeCompare(a.date) || a.createdOrder - b.createdOrder,
    )
    .slice(0, limit);

  const failed = [expenses.loadError, incomes.loadError].filter(
    (e) => e.failed,
  );

  const amountText = (row: Row) =>
    `${row.kind === "income" ? "+" : "-"}${formatNaira(row.amount)}`;
  const amountClass = (row: Row) =>
    row.kind === "income" ? "text-success-500" : "text-black-800";

  return (
    <section className="space-y-4 min-w-0">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium">Recent transactions</h2>
        <Link href="/transactions" className="text-sm text-primary-600">
          See all
        </Link>
      </div>
      <div className="rounded-3xl border border-gray-200 bg-white p-2 sm:p-3 lg:p-card">
        {expenses.isLoading || incomes.isLoading ? (
          <Loader />
        ) : failed.length > 0 ? (
          <ErrorState
            what="your recent transactions"
            error={failed[0].error}
            onRetry={() => failed.forEach((e) => e.retry())}
            isRetrying={failed.some((e) => e.isRetrying)}
          />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<BsReceipt />}
            title="Nothing recorded yet"
            description="Add an expense or income to see it here."
          />
        ) : (
          <>
            {/* Phones and tablets */}
            <ul className="divide-y divide-gray-100 lg:hidden">
              {rows.map((row) => (
                <li
                  key={row.key}
                  className="flex items-center justify-between gap-3 p-2 sm:p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        "size-9 shrink-0 rounded-xl flex items-center justify-center",
                        row.kind === "income"
                          ? "bg-primary-100 text-primary-600"
                          : "bg-accent-100 text-accent-600",
                      )}
                      aria-hidden
                    >
                      {row.kind === "income" ? (
                        <BsArrowDownLeft />
                      ) : (
                        <BsArrowUpRight />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-black-800 truncate">
                        {row.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {row.detail} · {formatEntryDate(row.date)}
                      </p>
                    </div>
                  </div>
                  <p
                    className={cn(
                      "text-sm font-medium tabular-nums whitespace-nowrap",
                      amountClass(row),
                    )}
                  >
                    {amountText(row)}
                  </p>
                </li>
              ))}
            </ul>

            {/* Desktop */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-500 border-b border-gray-200">
                    <th scope="col" className="font-medium pb-stack pr-3">
                      Name
                    </th>
                    <th scope="col" className="font-medium pb-stack px-3">
                      Date
                    </th>
                    <th
                      scope="col"
                      className="font-medium pb-stack pl-3 text-right"
                    >
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.key}
                      className="border-b border-gray-100 last:border-0"
                    >
                      <td className="py-stack pr-3">
                        <p className="font-medium text-black-800">{row.name}</p>
                        <p className="text-xs text-gray-500">{row.detail}</p>
                      </td>
                      <td className="py-stack px-3 whitespace-nowrap text-black-800">
                        {formatEntryDate(row.date)}
                      </td>
                      <td
                        className={cn(
                          "py-stack pl-3 text-right font-medium tabular-nums whitespace-nowrap",
                          amountClass(row),
                        )}
                      >
                        {amountText(row)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
