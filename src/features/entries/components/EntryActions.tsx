import { useState } from "react";
import { BsThreeDotsVertical } from "react-icons/bs";
import AppPopover from "@/components/ui/popover";
import { Icons } from "@/components/icons";

type Props = {
  label: string;
  onEdit: () => void;
  onDelete: () => void;
  isDeleting: boolean;
};

export default function EntryActions({
  label,
  onEdit,
  onDelete,
  isDeleting,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const pick = (action: () => void) => () => {
    setIsOpen(false);
    action();
  };
  return (
    <AppPopover
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      placement="bottom-end"
      trigger={
        <button className="dots-button" aria-label={`${label} actions`}>
          <BsThreeDotsVertical className="text-gray-400" />
        </button>
      }
    >
      <button
        onClick={pick(onEdit)}
        className="text-left text-xs text-gray-600 flex items-center gap-0.5"
      >
        {Icons.edit}
        <span>Edit</span>
      </button>
      <button
        onClick={pick(onDelete)}
        disabled={isDeleting}
        className="text-left text-xs text-gray-600 flex items-center gap-0.5"
      >
        {Icons.trash}
        <span>{isDeleting ? "Deleting..." : "Delete"}</span>
      </button>
    </AppPopover>
  );
}
