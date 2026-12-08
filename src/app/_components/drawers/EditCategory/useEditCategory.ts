import api from '@/app/utils/axiosInstance';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { SubmitHandler } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function useEditCategory({
  setShow,
  id,
}: {
  setShow: (i: boolean) => void;
  id: string;
}) {
  const queryClient = useQueryClient();

  // create category mutation
  const editCategoryMutation = useMutation({
    mutationFn: (name: string) =>
      api.patch<{ name: string }>(`settings/budget-categories/${id}`, { name }),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['getAllBudgetCategories'] }),
        // Expense lists and charts show category names, so refresh them too.
        queryClient.invalidateQueries({ queryKey: ['expenses'] }),
        queryClient.invalidateQueries({ queryKey: ['distribution'] }),
      ]);
      toast.success('Category edited successfully');
      setShow(false);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const onSubmit: SubmitHandler<{
    name: string;
  }> = async (data) => {
    await editCategoryMutation.mutateAsync(data.name);
  };
  return { onSubmit, editCategoryMutation };
}
