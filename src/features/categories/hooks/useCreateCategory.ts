import { createBudgetCategoryApi } from '@/features/budgets/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { SubmitHandler } from 'react-hook-form';
import toast from 'react-hot-toast';
import { apiErrorMessage } from '@/lib/errors';

export default function useCreateCategory({
  setShow,
}: {
  setShow: (i: boolean) => void;
}) {
  const queryClient = useQueryClient();

  // create category mutation
  const createCategoryMutation = useMutation({
    mutationFn: (name: string) =>
      createBudgetCategoryApi({ name }),
    onSuccess: async() => {
      await queryClient.invalidateQueries({ queryKey: ['getAllBudgetCategories'] });
      toast.success('Category created successfully');
      setShow(false);
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, 'Could not create the category'));
    },
  });

  const onSubmit: SubmitHandler<{
    name: string;
  }> = async (data) => {
    console.log('log data', data);
    await createCategoryMutation.mutateAsync(data.name);
  };
  return { onSubmit, createCategoryMutation };
}
