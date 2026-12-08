'use client';
import InnerPageHeader from '@/app/_components/Header/innerPageHeader';
import { BsPlus } from 'react-icons/bs';
import LoadingModal from '@/app/_components/modals/LoadingModal';
import useBudgetCategories from './useBudgetCategories';
import Button from '@/app/_components/button';
import CreateCategoryDrawer from '@/app/_components/drawers/CreateCategory';
import EditCategoryDrawer from '@/app/_components/drawers/EditCategory';
import { Icons } from '@/app/icons';

const Page = () => {
  const {
    budgetCategories,
    isBudgetCategriesLoading,
    showCreateCategoryDrawer,
    setShowCreateCategoryDrawer,
    showEditCategoryDrawer,
    setShowEditCategoryDrawer,
    selectedCategory,
    setSelectedCategory,
    deleteCategoryMutation,
  } = useBudgetCategories();

  return (
    <div className="relative">
      <InnerPageHeader isHeaderDark link="/settings" title="Budget Categories" />

      <div className="space-y-3 p-6">
        <div className="flex items-center justify-between gap-2">
          <p className="font-medium text-gray-800">All Categories</p>
          <Button
            onClick={() => {
              setShowCreateCategoryDrawer(true);
            }}
            buttonIcon={<BsPlus size={16} />}
            buttonTitle="Add new category"
            buttonType="icon"
            className="!bg-primary-500"
          />
        </div>
        <p className="text-xs text-gray-500">
          Tap a category to rename it. Categories already used by an expense can&apos;t be
          deleted.
        </p>
        {budgetCategories.map((category) => (
          <div
            key={category.uid}
            className="bg-gray-100 border border-gray-200 rounded-xl flex items-center justify-between gap-2"
          >
            <button
              className="flex-1 flex items-center gap-3 p-3 text-left text-gray-700 text-sm"
              onClick={() => {
                setSelectedCategory(category);
                setShowEditCategoryDrawer(true);
              }}
            >
              <span
                className="size-3 rounded-full shrink-0"
                style={{ backgroundColor: category.color }}
                aria-hidden
              />
              {category.name}
            </button>
            <button
              aria-label={`Delete ${category.name}`}
              className="p-3 text-gray-400 hover:text-red-600 disabled:opacity-50"
              disabled={deleteCategoryMutation.isPending}
              onClick={() => deleteCategoryMutation.mutate(category.uid)}
            >
              {Icons.trash}
            </button>
          </div>
        ))}
      </div>
      {showCreateCategoryDrawer && (
        <CreateCategoryDrawer
          show={showCreateCategoryDrawer}
          setShow={setShowCreateCategoryDrawer}
        />
      )}
      {showEditCategoryDrawer && (
        <EditCategoryDrawer
          show={showEditCategoryDrawer}
          setShow={setShowEditCategoryDrawer}
          selectedCategory={selectedCategory}
        />
      )}
      <LoadingModal
        isOpen={isBudgetCategriesLoading}
        onClose={() => {}}
        text="Fetching categories..."
      />
    </div>
  );
};

export default Page;
