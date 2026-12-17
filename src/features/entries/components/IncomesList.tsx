import cn from "classnames";
import { BsCashStack } from "react-icons/bs";
import {
  EntryFilter,
  INCOME_FREQUENCY_LABEL,
  Income,
  IncomeFrequency,
} from "@/types/budget";
import BudgetTag from "./BudgetTag";
import EntryActions from "./EntryActions";
import EntryList, { Column } from "./EntryList";
import { formatEntryDate, formatNaira } from "@/lib/format";
import { useDeleteEntry, useIncomes } from "../hooks/useEntries";

type Props = {
  filter: EntryFilter;
  onEdit: (income: Income) => void;
  showBudget?: boolean;
  emptyDescription?: string;
};

export const FrequencyBadge = ({
  frequency,
}: {
  frequency: IncomeFrequency;
}) => (
  <span
    className={cn(
      "inline-block rounded-full px-2.5 py-0.5 text-xs font-medium",
      frequency === "regular"
        ? "bg-primary-100 text-primary-700"
        : "bg-gray-100 text-gray-600",
    )}
  >
    {INCOME_FREQUENCY_LABEL[frequency]}
  </span>
);

export default function IncomesList({
  filter,
  onEdit,
  showBudget = false,
  emptyDescription = "Use “Add Income” to record your first one.",
}: Props) {
  const list = useIncomes(filter);
  const deleteIncome = useDeleteEntry("incomes");

  const columns: Column<Income>[] = [
    {
      header: "Name",
      cell: (i) => <span className="font-medium">{i.name}</span>,
    },
    {
      header: "Amount",
      cell: (i) => formatNaira(i.amount),
      className: "font-medium tabular-nums whitespace-nowrap",
    },
    {
      header: "Date",
      cell: (i) => formatEntryDate(i.date),
      className: "whitespace-nowrap",
    },
    { header: "Type", cell: (i) => <FrequencyBadge frequency={i.frequency} /> },
    ...(showBudget
      ? [
          {
            header: "Budget",
            cell: (i: Income) => <BudgetTag budget={i.budget} />,
          },
        ]
      : []),
  ];

  return (
    <EntryList
      title="All Income"
      items={list.items}
      getKey={(i) => i.uid}
      columns={columns}
      renderCard={(income) => (
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="size-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center shrink-0">
              <BsCashStack size={16} />
            </span>
            <div className="min-w-0">
              <p className="text-black-800 text-sm sm:text-base font-medium truncate">
                {income.name}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {INCOME_FREQUENCY_LABEL[income.frequency]} ·{" "}
                {formatEntryDate(income.date)}
                {showBudget && income.budget ? ` · ${income.budget.name}` : ""}
              </p>
            </div>
          </div>
          <p className="text-black-800 text-sm sm:text-base font-medium whitespace-nowrap">
            {formatNaira(income.amount)}
          </p>
        </div>
      )}
      renderActions={(income) => (
        <EntryActions
          label="Income"
          itemName={income.name}
          onEdit={() => onEdit(income)}
          onDelete={() => deleteIncome.mutate(income.uid)}
          isDeleting={
            deleteIncome.isPending && deleteIncome.variables === income.uid
          }
        />
      )}
      isLoading={list.isLoading}
      loadError={list.loadError}
      what="your income"
      empty={{
        icon: <BsCashStack />,
        title: "No income yet",
        description: emptyDescription,
      }}
      hasMore={list.hasMore}
      isLoadingMore={list.isLoadingMore}
      onLoadMore={list.loadMore}
    />
  );
}
