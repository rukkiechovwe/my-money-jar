"use client";
import dynamic from "next/dynamic";
import DrawerLoading from "@/components/ui/DrawerLoading";
import { useState } from "react";
import toast from "react-hot-toast";
import { Skeleton } from "@nextui-org/react";
import Button from "@/components/ui/button";
import DashboardHeader from "@/components/layout/DashboardHeader";
import DashboardWrapper from "@/components/layout/dashboardWrapper";
import useBudgets from "@/features/budgets/hooks/useBudgets";
import EmptyState from "@/components/ui/emptyState";
import ErrorState from "@/components/ui/errorState";
import { Budget } from "@/types/budget";
import BudgetItem from "@/features/budgets/components/budgetItem";
import BudgetActions from "@/features/budgets/components/BudgetActions";
import BudgetsTable from "@/features/budgets/components/BudgetsTable";
import LoadingModal from "@/components/ui/LoadingModal";
import DeleteBudgetModal from "@/features/budgets/components/DeleteBudgetModal";
import { BsChevronDown, BsPieChart, BsWallet2, BsPlus } from "react-icons/bs";
import AppPopover from "@/components/ui/popover";
import { Icons } from "@/components/icons";

const CreateBudgetDrawer = dynamic(() => import("@/features/budgets/components/CreateBudgetDrawer"), {
  ssr: false,
  loading: () => <DrawerLoading />,
});

const actions = [
  {
    name: "Create New Budget",
    key: "create",
    icon: Icons.add,
  },
  {
    name: "Duplicate Last Budget",
    key: "duplicate",
    icon: Icons.copy,
  },
];

const BudgetPage = () => {
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const {
    createBudgetComponent,
    setCreateBudgetComponent,
    budgetId,
    setBudgetId,
    typeOfDrawer,
    setTypeOfDrawer,
    budgetData,
    setBudgetData,
    budgets,
    deleteBudgetMutation,
    isPending,
    budgetsError,
    showDeleteBudgetModal,
    setShowDeleteBudgetModal,
    duplicateBudgeteMutation,
  } = useBudgets();

  const openEdit = (budget: Budget) => {
    setTypeOfDrawer("edit");
    setBudgetId(budget.uid);
    setBudgetData({
      name: budget.name,
      purpose: budget.purpose,
      startDate: budget.startDate,
      endDate: budget.endDate,
    });
    setCreateBudgetComponent(true);
  };
  const openDelete = (budget: Budget) => {
    setBudgetId(budget.uid);
    setShowDeleteBudgetModal(true);
  };
  const renderActions = (budget: Budget) => (
    <BudgetActions
      budgetName={budget.name}
      onEdit={() => openEdit(budget)}
      onDuplicate={() => duplicateBudgeteMutation.mutate(budget.uid)}
      onDelete={() => openDelete(budget)}
      isDuplicating={
        duplicateBudgeteMutation.isPending &&
        duplicateBudgeteMutation.variables === budget.uid
      }
    />
  );

  return (
    <div className="motion-safe:animate-fadeIn"
    >
      <DashboardWrapper>
        <div className="">
          <div className="relative w-full">
            <DashboardHeader
              headerTitle="Budgets"
              description="Be a step ahead of your expenses"
            />

            <div className="flex items-center justify-between gap-3 w-full pb-4 px-page relative">
              <h2 className="text-lg font-medium">All Budgets</h2>

              <button
                onClick={async () => {
                  setCreateMenuOpen(false);
                  setTypeOfDrawer("create");
                  setBudgetData(undefined);
                  setBudgetId(null);
                  setCreateBudgetComponent(true);
                }}
                className="flex items-center gap-1 bg-primary-600 hover:bg-primary-700 text-white font-medium text-xs md:text-sm py-2 md:py-3 px-3 md:px-4 rounded-xl !w-fit"
              >
                <BsPlus size={20} /> Create Budget
              </button>
            </div>

            <div className="w-full">
              {isPending ? (
                <div className="grid gap-stack p-4 lg:px-page md:grid-cols-2">
                  {[...Array(4)].map((_, index) => (
                    <Skeleton
                      key={index}
                      className="h-[100px] w-full rounded-[20px]"
                    />
                  ))}
                </div>
              ) : budgetsError.failed ? (
                <ErrorState
                  what="your budgets"
                  error={budgetsError.error}
                  onRetry={budgetsError.retry}
                  isRetrying={budgetsError.isRetrying}
                  className="px-page"
                />
              ) : budgets?.length === 0 ? (
                <EmptyState
                  icon={<BsWallet2 />}
                  title="You do not have any budget history yet."
                />
              ) : (
                <>
                  {/* Phones and tablets: cards */}
                  <div className="grid gap-stack p-4 md:grid-cols-2 bg-gray-100 lg:hidden">
                    {budgets?.map((budget: Budget) => {
                      const income = Number(budget?.totalIncome) || 0;
                      const spent = Number(budget?.totalExpenses) || 0;
                      // Both bars are scaled to the larger of income and spending.
                      const largest = Math.max(income, spent);
                      const widthOf = (value: number) =>
                        largest > 0
                          ? Math.min((value / largest) * 100, 100)
                          : 0;
                      return (
                        <BudgetItem
                          key={budget.uid}
                          budget={budget}
                          incomeWidth={widthOf(income)}
                          expenseWidth={widthOf(spent)}
                          actions={renderActions(budget)}
                        />
                      );
                    })}
                  </div>

                  {/* Desktop: table */}
                  <div className="hidden lg:block px-page">
                    <BudgetsTable
                      budgets={budgets ?? []}
                      renderActions={renderActions}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </DashboardWrapper>
      {createBudgetComponent && (
        <CreateBudgetDrawer
          key={`${typeOfDrawer}-${budgetId ?? "new"}`}
          type={typeOfDrawer}
          show={createBudgetComponent}
          setShow={setCreateBudgetComponent}
          budgetData={budgetData}
          budgetId={budgetId ?? ""}
        />
      )}

      <LoadingModal
        isOpen={deleteBudgetMutation.isPending}
        onClose={() => {}}
        text="Please wait..."
      />
      <DeleteBudgetModal
        showDeleteBudgetModal={showDeleteBudgetModal}
        handleCloseDeleteModal={() => setShowDeleteBudgetModal(false)}
        budgetId={budgetId ?? ""}
        handleOpenSuccessfulModal={() => toast.success("Budget deleted")}
      />
    </div>
  );
};

export default BudgetPage;
