import { useState } from 'react';
import cn from 'classnames';
import { Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from '@nextui-org/react';
import { BsExclamationTriangleFill } from 'react-icons/bs';
import Button from '@/components/ui/button';
import { useBudgetOptions } from '@/features/entries/hooks/useEntries';
import useDeleteBudget from '../hooks/useDeleteBudget';

type Props = {
  showDeleteBudgetModal: boolean;
  handleCloseDeleteModal: () => void;
  handleOpenSuccessfulModal: () => void;
  budgetId: string;
};

const CHOICES = [
  {
    keepEntries: true,
    title: 'Keep its income and expenses',
    hint: 'They stay in Transactions with no budget.',
  },
  {
    keepEntries: false,
    title: 'Delete them too',
    hint: 'Its income and expenses are removed for good.',
  },
];

/** Asks whether to keep the budget's income and expenses before deleting it. */
export default function DeleteBudgetModal({
  showDeleteBudgetModal,
  handleCloseDeleteModal,
  handleOpenSuccessfulModal,
  budgetId,
}: Props) {
  const [keepEntries, setKeepEntries] = useState(true);
  const { budgets } = useBudgetOptions();
  const budgetName = budgets.find((b) => b.uid === budgetId)?.name;
  const { deleteBudgetMutation } = useDeleteBudget({
    budgetId,
    handleCloseDeleteModal: () => {
      setKeepEntries(true);
      handleCloseDeleteModal();
    },
    handleOpenSuccessfulModal,
  });

  return (
    <Modal
      isOpen={showDeleteBudgetModal}
      placement="center"
      onClose={handleCloseDeleteModal}
      classNames={{
        closeButton: '!m-0 top-5 right-5 bg-gray-200 text-black-800 rounded-lg *:size-4',
      }}
    >
      <ModalContent className="p-6 space-y-6 rounded-[40px] max-w-[380px]">
        {(onClose) => (
          <>
            <ModalHeader className="p-0">
              <span className="mx-auto size-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                <BsExclamationTriangleFill size={28} />
              </span>
            </ModalHeader>
            <ModalBody className="space-y-4 p-0">
              <h1 className="font-medium text-xl text-black-800 text-center">
                Delete {budgetName ? `“${budgetName}”` : 'this budget'}?
              </h1>
              <fieldset className="space-y-2">
                <legend className="text-sm text-gray-600 mb-2">
                  What should happen to its income and expenses?
                </legend>
                {CHOICES.map((choice) => {
                  const selected = keepEntries === choice.keepEntries;
                  return (
                    <label
                      key={String(choice.keepEntries)}
                      className={cn(
                        'flex gap-3 items-start cursor-pointer rounded-2xl border p-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-600',
                        selected ? 'border-primary-600 bg-primary-50' : 'border-gray-200',
                      )}
                    >
                      <input
                        type="radio"
                        name="keepEntries"
                        checked={selected}
                        onChange={() => setKeepEntries(choice.keepEntries)}
                        className="mt-1 accent-primary-600"
                      />
                      <span>
                        <span className="block text-sm font-medium text-black-800">{choice.title}</span>
                        <span className="block text-xs text-gray-500">{choice.hint}</span>
                      </span>
                    </label>
                  );
                })}
              </fieldset>
            </ModalBody>
            <ModalFooter className="p-0 flex gap-4">
              <Button onClick={onClose} className="!bg-gray-100 !text-black-800">
                Cancel
              </Button>
              <Button
                className="!bg-red-600"
                onClick={() => deleteBudgetMutation.mutate(keepEntries)}
                loading={deleteBudgetMutation.isPending}
              >
                Delete
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
