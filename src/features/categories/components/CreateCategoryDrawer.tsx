import React from 'react';
import BottomDrawer from '@/components/ui/BottomDrawer';
import Button from '@/components/ui/button';
import { motion } from 'framer-motion';
import Input from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import useCreateCategory from '../hooks/useCreateCategory';
import { createCategorySchema } from '@/lib/form-schemas';

type Props = {
  setShow: (i: boolean) => void;
  show: boolean;
};

export default function CreateCategoryDrawer({ show, setShow }: Props) {
  const { onSubmit, createCategoryMutation } = useCreateCategory({ setShow });
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<{ name: string }>({
    defaultValues: {
      name: '',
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
            loading={createCategoryMutation.isPending}
            onClick={handleSubmit(onSubmit)}
          >
            Save
          </Button>
        }
        label="Create New Category"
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
