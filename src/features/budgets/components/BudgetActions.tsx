import { useState } from 'react';
import { BsThreeDotsVertical } from 'react-icons/bs';
import AppPopover from '@/components/ui/popover';

type Props = {
  budgetName: string;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  isDuplicating?: boolean;
};

/** The ⋯ menu on a budget card or table row. Closes as soon as an option is picked. */
export default function BudgetActions({ budgetName, onEdit, onDuplicate, onDelete, isDuplicating }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const pick = (action: () => void) => () => {
    setIsOpen(false);
    action();
  };
  const options = [
    { label: 'Edit budget', onClick: onEdit },
    { label: isDuplicating ? 'Duplicating...' : 'Duplicate', onClick: onDuplicate, disabled: isDuplicating },
    { label: 'Delete', onClick: onDelete },
  ];
  return (
    <AppPopover
      placement="bottom-end"
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      trigger={
        <button
          className="bg-gray-100 hover:bg-gray-200 rounded-full size-10 shrink-0 flex items-center justify-center text-gray-500"
          aria-label={`${budgetName} actions`}
        >
          <BsThreeDotsVertical />
        </button>
      }
    >
      {options.map((option) => (
        <button
          key={option.label}
          onClick={pick(option.onClick)}
          disabled={option.disabled}
          className="block w-full min-h-10 px-2 -mx-2 rounded-lg text-left text-sm hover:bg-gray-50 disabled:opacity-50"
        >
          {option.label}
        </button>
      ))}
    </AppPopover>
  );
}
