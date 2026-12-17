"use client";
import dynamic from "next/dynamic";
import DrawerLoading from "@/components/ui/DrawerLoading";
import { Key, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Tab, Tabs } from "@nextui-org/react";
import { isAxiosError } from "axios";
import { BsPlus, BsWallet2 } from "react-icons/bs";
import EmptyState from "@/components/ui/emptyState";
import ErrorState from "@/components/ui/errorState";
import InnerPageHeader from "@/components/layout/innerPageHeader";
import Button from "@/components/ui/button";
import ExpensesList from "@/features/entries/components/ExpensesList";
import IncomesList from "@/features/entries/components/IncomesList";
import SummaryTiles from "@/features/entries/components/SummaryTiles";
import AnalysisTab from "@/features/entries/components/AnalysisTab";
import useEntryForms from "@/features/entries/hooks/useEntryForms";
import { useSummary } from "@/features/entries/hooks/useEntries";
import PeriodPicker from "@/features/entries/components/PeriodPicker";
import { Period, periodFilter } from "@/lib/format";
import BottomButton from "./_components/bottomButton";
import useBudgetById from "@/features/budgets/hooks/useBudgetById";
import useDuplicateBudget from "@/features/budgets/hooks/useDuplicateBudget";
import BudgetActions from "@/features/budgets/components/BudgetActions";
import DeleteBudgetModal from "@/features/budgets/components/DeleteBudgetModal";

const CreateBudgetDrawer = dynamic(() => import("@/features/budgets/components/CreateBudgetDrawer"), {
  ssr: false,
  loading: () => <DrawerLoading />,
});

type TabKey = "expenses" | "income" | "analysis";

const Page = ({ params }: { params: { budgetId: string } }) => {
  const { budgetDetails, defaultEntryDate, detailsError } = useBudgetById({
    budgetId: params.budgetId,
  });
  const {
    forms,
    openAddExpense,
    openEditExpense,
    openAddIncome,
    openEditIncome,
  } = useEntryForms({
    defaultBudgetId: params.budgetId,
    defaultDate: defaultEntryDate,
  });

  const router = useRouter();
  const duplicateBudget = useDuplicateBudget(params.budgetId);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const [tab, setTab] = useState<TabKey>("expenses");
  const [period, setPeriod] = useState<Period | null>(null);
  const filter = useMemo(
    () => ({
      budgetId: params.budgetId,
      ...(period ? periodFilter(period) : {}),
    }),
    [params.budgetId, period],
  );
  const totals = useSummary(filter);
  const emptyHint = period
    ? "Nothing in these dates. Try another range or the whole budget."
    : undefined;

  const addAction =
    tab === "income"
      ? { label: "Add Income", onClick: openAddIncome }
      : { label: "Add Expense", onClick: openAddExpense };

  if (detailsError.failed) {
    const notFound =
      isAxiosError(detailsError.error) &&
      detailsError.error.response?.status === 404;
    return (
      <div className="space-y-4 lg:space-y-section pb-10 lg:pt-4">
        <InnerPageHeader link="/budgets" title="Budget" />
        <div className="px-page">
          {notFound ? (
            <div className="space-y-2 text-center">
              <EmptyState
                icon={<BsWallet2 />}
                title="This budget doesn't exist"
                description="It may have been deleted."
              />
              <Link href="/budgets" className="text-sm text-primary-600">
                Back to budgets
              </Link>
            </div>
          ) : (
            <ErrorState
              what="this budget"
              error={detailsError.error}
              onRetry={detailsError.retry}
              isRetrying={detailsError.isRetrying}
            />
          )}
        </div>
      </div>
    );
  }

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
          {budgetDetails && (
            <BudgetActions
              budgetName={budgetDetails.name}
              onEdit={() => setShowEdit(true)}
              onDuplicate={() => duplicateBudget.mutate()}
              onDelete={() => setShowDelete(true)}
              isDuplicating={duplicateBudget.isPending}
            />
          )}
        </div>
      </InnerPageHeader>

      {budgetDetails && (
        <section className="space-y-4 px-page" aria-label="Totals">
          <PeriodPicker
            period={period}
            onChange={setPeriod}
            bounds={{
              from: budgetDetails.startDate,
              to: budgetDetails.endDate,
            }}
          />
          <SummaryTiles
            summary={totals.summary}
            isLoading={totals.isLoading}
            loadError={totals.loadError}
            filter={filter}
          />
        </section>
      )}

      <div className="lg:px-page min-w-0">
        <Tabs
          fullWidth
          className="px-4 lg:px-0"
          selectedKey={tab}
          onSelectionChange={(key: Key) => setTab(key as TabKey)}
          aria-label="Budget sections"
        >
          <Tab key="expenses" title="Expenses" className="w-full p-0">
            <ExpensesList
              filter={filter}
              onEdit={openEditExpense}
              emptyDescription={emptyHint}
            />
          </Tab>
          <Tab key="income" title="Income" className="w-full p-0">
            <IncomesList
              filter={filter}
              onEdit={openEditIncome}
              emptyDescription={emptyHint}
            />
          </Tab>
          <Tab key="analysis" title="Analysis" className="w-full p-0">
            <AnalysisTab
              path={`/budgets/${params.budgetId}/insights`}
              params={period ? periodFilter(period) : {}}
              distributionFilter={filter}
            />
          </Tab>
        </Tabs>
      </div>

      <BottomButton>
        <Button onClick={addAction.onClick}>{addAction.label}</Button>
      </BottomButton>

      {forms}

      {showEdit && budgetDetails && (
        <CreateBudgetDrawer
          type="edit"
          show={showEdit}
          setShow={setShowEdit}
          budgetId={params.budgetId}
          budgetData={{
            name: budgetDetails.name,
            purpose: budgetDetails.purpose,
            startDate: budgetDetails.startDate,
            endDate: budgetDetails.endDate,
          }}
        />
      )}
      <DeleteBudgetModal
        showDeleteBudgetModal={showDelete}
        handleCloseDeleteModal={() => setShowDelete(false)}
        budgetId={params.budgetId}
        handleOpenSuccessfulModal={() => {
          // The budget is gone, so leave its page.
          toast.success("Budget deleted");
          router.replace("/budgets");
        }}
      />
    </div>
  );
};

export default Page;
