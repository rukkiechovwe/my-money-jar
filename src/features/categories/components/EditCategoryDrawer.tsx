import React from 'react';
import BottomDrawer from '@/components/ui/BottomDrawer';
import Button from '@/components/ui/button';
import { motion } from 'framer-motion';
import Input from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import useCreateCategory from '../hooks/useEditCategory';
import { createCategorySchema } from '@/lib/form-schemas';
import { BudgetCategory } from '@/types/budget';

type Props = {
  setShow: (i: boolean) => void;
  show: boolean;
  selectedCategory: BudgetCategory | null;
};

export default function EditCategoryDrawer({ show, setShow, selectedCategory }: Props) {
  const { onSubmit, editCategoryMutation } = useCreateCategory({
    setShow,
    id: selectedCategory?.uid ?? '',
  });
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<{ name: string }>({
    defaultValues: {
      name: selectedCategory?.name || '',
    },
    resolver: yupResolver(createCategorySchema),
  });
  return (
    <motion.div
      initial={{ opacity: 0, y: 90 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="h-[100dvh] w-full z-[40] inset-0 fixed bg-[#1c1c1c73] md:flex md:items-center md:justify-center md:p-6"
    >
      <BottomDrawer
        footer={
          <Button
            loading={editCategoryMutation.isPending}
            onClick={handleSubmit(onSubmit)}
          >
            Save
          </Button>
        }
        label="Edit category"
        back={false}
        show={show}
        close={true}
        onClose={() => setShow(false)}
      >
        <form className="space-y-6" id="create-budget-form">
          <Input
            label="Name of category"
            inputName="name"
            type="text"
            placeholder="e.g Housing"
            {...register('name')}
            error={errors?.name?.message}
          />
        </form>
      </BottomDrawer>
    </motion.div>
  );
}
