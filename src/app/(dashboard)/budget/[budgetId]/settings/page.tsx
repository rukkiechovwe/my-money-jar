'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import InnerPageHeader from '@/app/_components/Header/innerPageHeader';
import { Icons } from '@/app/icons';
import SuccessfulModal from '@/app/_components/modals/SuccessfulModal';
import DeleteBudgetModal from '@/app/_components/modals/DeleteBudget';
import CreateBudgetDrawer from '@/app/_components/drawers/CreateBudget';
import api from '@/app/utils/axiosInstance';
import { ApiResponse } from '@/app/types/index';
import { Budget, BudgetDetails } from '@/app/types/budget';

type Action = 'edit' | 'duplicate' | 'delete';

const actions: { title: string; icon: JSX.Element; description: string; action: Action }[] = [
  {
    title: 'Edit Budget',
    icon: Icons.edit,
    description: 'Change the name, purpose or dates of this budget.',
    action: 'edit',
  },
  {
    title: 'Duplicate Budget',
    icon: Icons.copy,
    description: 'Start a new budget with the same income as this one.',
    action: 'duplicate',
  },
  {
    title: 'Delete Budget',
    icon: Icons.trash,
    description: 'Permanently remove this budget with its income and expenses.',
    action: 'delete',
  },
];

const Page = ({ params }: { params: { budgetId: string } }) => {
  const navigate = useRouter();
  const queryClient = useQueryClient();
  const [showEditDrawer, setShowEditDrawer] = useState<boolean>(false);
  const [showDeleteBudgetModal, setShowDeleteBudgetModal] = useState<boolean>(false);
  const [showSuccessfulModal, setShowSuccessfulModal] = useState<boolean>(false);

  const { data: budget } = useQuery({
    queryKey: ['getSingleBudget', params.budgetId],
    queryFn: async () =>
      (await api.get<ApiResponse<BudgetDetails>>(`/budgets/${params.budgetId}`)).data,
  });

  const duplicateMutation = useMutation({
    mutationFn: async () =>
      (await api.post<ApiResponse<Budget>>(`budgets/${params.budgetId}/duplicate`)).data,
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['getAllBudgets'] });
      toast.success('Budget duplicated');
      navigate.push(`/budget/${data.data.uid}`);
    },
    onError: () => toast.error('Could not duplicate budget'),
  });

  const handleAction = (action: Action) => {
    if (action === 'edit') setShowEditDrawer(true);
    if (action === 'duplicate') duplicateMutation.mutate();
    if (action === 'delete') setShowDeleteBudgetModal(true);
  };

  return (
    <div className="">
      <InnerPageHeader link={`/budget/${params.budgetId}`} title="Budget Settings" />
      <div className="p-6 space-y-4">
        {actions.map((item) => (
          <button
            key={item.action}
            className="w-full p-4 bg-gray-100 border border-gray-200 rounded-[20px] flex items-center gap-3 text-left"
            onClick={() => handleAction(item.action)}
            disabled={item.action === 'duplicate' && duplicateMutation.isPending}
          >
            <div className="text-gray-400 bg-white w-9 h-9 shrink-0 rounded-full flex items-center justify-center">
              {item.icon}
            </div>
            <div className="space-y-1 flex-1">
              <p
                className={
                  item.action === 'delete'
                    ? 'font-medium text-red-600'
                    : 'font-medium text-black-800'
                }
              >
                {item.action === 'duplicate' && duplicateMutation.isPending
                  ? 'Duplicating...'
                  : item.title}
              </p>
              <p className="text-xs text-gray-600">{item.description}</p>
            </div>
            <span className="text-gray-400">{Icons.forwardArrow}</span>
          </button>
        ))}
      </div>

      {showEditDrawer && budget?.data && (
        <CreateBudgetDrawer
          type="edit"
          show={showEditDrawer}
          setShow={setShowEditDrawer}
          budgetId={params.budgetId}
          budgetData={{
            name: budget.data.name,
            purpose: budget.data.purpose,
            startDate: budget.data.startDate,
            endDate: budget.data.endDate,
          }}
        />
      )}
      <DeleteBudgetModal
        showDeleteBudgetModal={showDeleteBudgetModal}
        handleCloseDeleteModal={() => setShowDeleteBudgetModal(false)}
        budgetId={params.budgetId}
        handleOpenSuccessfulModal={() => setShowSuccessfulModal(true)}
      />
      <SuccessfulModal
        title="Deleted successfully"
        isOpen={showSuccessfulModal}
        onClose={() => {
          setShowSuccessfulModal(false);
          navigate.push('/budgets');
        }}
      />
    </div>
  );
};

export default Page;
