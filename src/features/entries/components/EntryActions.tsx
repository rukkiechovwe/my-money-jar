import { useState } from 'react';
import { BsThreeDotsVertical } from 'react-icons/bs';
import AppPopover from '@/components/ui/popover';
import ConfirmModal from '@/components/ui/confirmModal';
import { Icons } from '@/components/icons';

type Props = {
  /** "Expense" or "Income". */
  label: string;
  /** The entry's own name, shown when asking to confirm a delete. */
  itemName: string;
  onEdit: () => void;
  onDelete: () => void;
  isDeleting: boolean;
};

const itemClass =
  'flex w-full min-h-10 items-center gap-2 px-2 -mx-2 rounded-lg text-left text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 [&>svg]:shrink-0';

/** The ⋯ menu on each income or expense: Edit, and Delete after a confirmation. */
export default function EntryActions({ label, itemName, onEdit, onDelete, isDeleting }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  // Close the menu as soon as an action is picked.
  const pick = (action: () => void) => () => {
    setIsOpen(false);
    action();
  };
  return (
    <>
      <AppPopover
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement="bottom-end"
        trigger={
          <button
            className="size-10 -mr-2 shrink-0 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100"
            aria-label={`${label} actions`}
          >
            <BsThreeDotsVertical />
          </button>
        }
      >
        <button onClick={pick(onEdit)} className={itemClass}>
          {Icons.edit}
          <span>Edit</span>
        </button>
        <button onClick={pick(() => setConfirming(true))} disabled={isDeleting} className={itemClass}>
          {Icons.trash}
          <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
        </button>
      </AppPopover>
      <ConfirmModal
        isOpen={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={onDelete}
        title={`Delete “${itemName}”?`}
        description={`This ${label.toLowerCase()} will be removed for good.`}
      />
    </>
  );
}
