import { BsReceipt } from "react-icons/bs";
import { EntryFilter, Expense } from "@/types/budget";
import BudgetTag from "./BudgetTag";
import EntryActions from "./EntryActions";
import EntryList, { Column } from "./EntryList";
import { formatEntryDate, formatNaira } from "@/lib/format";
import { useDeleteEntry, useExpenses } from "../hooks/useEntries";

type Props = {
  filter: EntryFilter;
  onEdit: (expense: Expense) => void;
  showBudget?: boolean;
  emptyDescription?: string;
};

const CategoryCell = ({ expense }: { expense: Expense }) => (
  <span className="inline-flex items-center gap-2">
    <span
      className="size-2.5 shrink-0 rounded-full"
      style={{ backgroundColor: expense.category?.color }}
      aria-hidden
    />
    {expense.category?.name}
  </span>
);

export default function ExpensesList({
  filter,
  onEdit,
  showBudget = false,
  emptyDescription = "Use “Add Expense” to track your first one.",
}: Props) {
  const list = useExpenses(filter);
  const deleteExpense = useDeleteEntry("expenses");

  const columns: Column<Expense>[] = [
    {
      header: "Name",
      cell: (e) => <span className="font-medium">{e.narration}</span>,
    },
    {
      header: "Date",
      cell: (e) => formatEntryDate(e.date),
      className: "whitespace-nowrap",
    },
    {
      header: "Amount",
      cell: (e) => formatNaira(e.amount),
      className: "font-medium tabular-nums whitespace-nowrap",
    },
    { header: "Category", cell: (e) => <CategoryCell expense={e} /> },
    ...(showBudget
      ? [
          {
            header: "Budget",
            cell: (e: Expense) => <BudgetTag budget={e.budget} />,
          },
        ]
      : []),
  ];

  return (
    <EntryList
      title="All Expenses"
      items={list.items}
      getKey={(e) => e.uid}
      columns={columns}
      renderCard={(expense) => (
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="size-3 shrink-0 rounded-full"
              style={{ backgroundColor: expense.category?.color }}
              aria-hidden
            />
            <div className="min-w-0">
              <p className="text-black-800 text-sm sm:text-base font-medium truncate">
                {expense.narration}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {expense.category?.name} · {formatEntryDate(expense.date)}
                {showBudget && expense.budget
                  ? ` · ${expense.budget.name}`
                  : ""}
              </p>
            </div>
          </div>
          <p className="text-black-800 text-sm sm:text-base font-medium whitespace-nowrap">
            {formatNaira(expense.amount)}
          </p>
        </div>
      )}
      renderActions={(expense) => (
        <EntryActions
          label="Expense"
          itemName={expense.narration}
          onEdit={() => onEdit(expense)}
          onDelete={() => deleteExpense.mutate(expense.uid)}
          isDeleting={
            deleteExpense.isPending && deleteExpense.variables === expense.uid
          }
        />
      )}
      isLoading={list.isLoading}
      loadError={list.loadError}
      what="your expenses"
      empty={{
        icon: <BsReceipt />,
        title: "No expenses yet",
        description: emptyDescription,
      }}
      hasMore={list.hasMore}
      isLoadingMore={list.isLoadingMore}
      onLoadMore={list.loadMore}
    />
  );
}
