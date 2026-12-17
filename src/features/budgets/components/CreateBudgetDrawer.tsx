'use client';

import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { createBudgetSchema } from '@/lib/form-schemas';
import BottomDrawer from '@/components/ui/BottomDrawer';
import Input from '@/components/ui/input';
import Button from '@/components/ui/button';
import useCreateBudget from '../hooks/useCreateBudget';
import LoadingModal from '@/components/ui/LoadingModal';
import { SuccessModal } from '@/components/ui/SuccessfulModal';
import { CreateBudgetForm } from '@/types/budget';
import { Dispatch, SetStateAction } from 'react';

interface Props {
  setShow: (i: boolean) => void;
  show: boolean;
  type: 'create' | 'edit';
  budgetId?: string;
  budgetData?: CreateBudgetForm;
  setTypeOfDrawer?: Dispatch<SetStateAction<'create' | 'edit'>>;
}

// Day after the given date, used as the earliest allowed end date.
const getDate = (date: string): string =>
  date ? new Date(new Date(date).getTime() + 86400000).toISOString().split('T')[0] : '';

// Value for a date input (YYYY-MM-DD) from a stored date or ISO string.
const toDateInput = (date: string): string => (date ? date.slice(0, 10) : '');

const CreateBudgetDrawer = ({
  setShow,
  show,
  budgetData,
  budgetId,
  type,
  setTypeOfDrawer,
}: Props) => {
  const {
    onSubmit,
    showLoadingModal,
    handleShowLoadingModal,
    showSuccessModal,
    handleShowSuccessModal,
  } = useCreateBudget({
    setShow,
    type,
    budgetId,
    setTypeOfDrawer,
  });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid, isDirty },
  } = useForm<{ name: string; purpose: string; startDate: string; endDate: string }>({
    defaultValues: {
      name: budgetData?.name || '',
      purpose: budgetData?.purpose || '',
      startDate: toDateInput(budgetData?.startDate ?? ''),
      endDate: toDateInput(budgetData?.endDate ?? ''),
    },
    resolver: yupResolver(createBudgetSchema),
    mode: 'onChange',
  });

  const startDate = watch('startDate');
  const minEndDate = getDate(startDate);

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
          <Button onClick={handleSubmit(onSubmit)} disabled={!isValid || !isDirty}>
            Proceed
          </Button>
        }
        label={type === 'edit' ? 'Edit Budget' : 'Create New Budget'}
        back={false}
        show={show}
        close={true}
        onClose={() => {
          if (setTypeOfDrawer) {
            setTypeOfDrawer('create');
          }
          setShow(false);
        }}
      >
        <form className="space-y-6" id="create-budget-form">
          <Input
            label="Name of budget"
            inputName="name"
            type="text"
            placeholder="January..."
            {...register('name')}
            error={errors?.name?.message}
          />
          <Input
            label="Purpose of budget"
            inputName="purpose"
            type="text"
            placeholder="Monthly expenses..."
            {...register('purpose')}
            error={errors?.purpose?.message}
          />
          <div className="flex gap-3 justify-between">
            <Input
              label="Start date"
              inputName="startdate"
              type="date"
              placeholder="Select date..."
              {...register('startDate')}
              error={errors?.startDate?.message}
              className="!w-1/2"
            />
            <Input
              label="End date"
              inputName="endDate"
              type="date"
              placeholder="Select date..."
              min={minEndDate}
              disabled={!startDate}
              {...register('endDate')}
              error={errors?.endDate?.message}
              className="!w-1/2"
            />
          </div>
        </form>
      </BottomDrawer>
      <LoadingModal
        text={type === 'edit' ? 'Please wait...' : 'Creating...'}
        isOpen={showLoadingModal}
        onClose={handleShowLoadingModal}
      />
      <SuccessModal isOpen={showSuccessModal} onClose={handleShowSuccessModal} />
    </motion.div>
  );
};

export default CreateBudgetDrawer;
