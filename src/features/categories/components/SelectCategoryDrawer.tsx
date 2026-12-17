import React, { Dispatch, SetStateAction } from 'react';
import BottomDrawer from '@/components/ui/BottomDrawer';
import { motion } from 'framer-motion';
import { BudgetCategory } from '@/types/budget';
import Loader from '@/components/ui/loader';
import cn from 'classnames';

type Props = {
  setShow: (i: boolean) => void;
  show: boolean;
  categories: BudgetCategory[];
  isLoading: boolean;
  selectedCategory: BudgetCategory | null;
  setSelectedCategory?: Dispatch<SetStateAction<BudgetCategory | null>>;
  handleUpdateCategory?: (category: BudgetCategory, index: number) => void;
  index?: number;
};
export default function SelectCategoryDrawer({
  show,
  setShow,
  categories,
  isLoading,
  selectedCategory,
  setSelectedCategory,
  handleUpdateCategory,
  index,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 90 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="h-[100dvh] w-full z-[40] inset-0 fixed bg-[#1c1c1c73] md:flex md:items-center md:justify-center md:p-6"
    >
      <BottomDrawer
        label="Select category"
        back={false}
        show={show}
        close={true}
        onClose={() => setShow(false)}
      >
        {isLoading ? (
          <Loader />
        ) : (
          <div className={cn('grid grid-cols-3 gap-[14px] max-h-[360px] overflow-auto')}>
            {categories.map((category: BudgetCategory) => (
              <button
                key={category.uid}
                className={cn(
                  'flex flex-col items-center text-center p-3 space-y-2 bg-gray-100 border rounded-2xl',
                  selectedCategory === category
                    ? 'border-primary-600'
                    : 'border-gray-200',
                )}
                onClick={() => {
                  handleUpdateCategory
                    ? handleUpdateCategory(category, index || 0)
                    : setSelectedCategory && setSelectedCategory(category);
                  setShow(false);
                }}
              >
                <div className="size-10 bg-white rounded-full"></div>
                <p className="text-black-800 text-xs">{category.name}</p>
              </button>
            ))}
          </div>
        )}
      </BottomDrawer>
    </motion.div>
  );
}
