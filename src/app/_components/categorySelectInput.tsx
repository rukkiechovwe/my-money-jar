import React, { Dispatch, SetStateAction } from 'react';
import { BsChevronDown } from 'react-icons/bs';
import { BudgetCategory } from '../types/budget';

type Props = {
  setShowCategoriesDrawer: Dispatch<SetStateAction<boolean>>;
  category?: BudgetCategory | null;
};

export default function CategorySelectInput({
  setShowCategoriesDrawer,
  category,
}: Props) {
  return (
    <button
      type="button"
      onClick={() => setShowCategoriesDrawer(true)}
      className="rounded-2xl p-4 bg-gray-100 border border-gray-200 space-y-1 text-left w-1/2"
    >
      <p className="text-xs text-gray-500">Name of category</p>
      <div className="flex items-center justify-between text-gray-600">
        <div className="flex items-center gap-2 w-full">
          {/* image */}
          <span className="truncate text-ellipsis">
            {category?.name ?? 'Select'}
          </span>
        </div>
        <BsChevronDown />
      </div>
    </button>
  );
}
