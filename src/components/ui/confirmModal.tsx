import { ReactNode } from 'react';
import { Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from '@nextui-org/react';
import { BsExclamationTriangleFill } from 'react-icons/bs';
import Button from './button';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: string;
};

/** Asks "are you sure?" before something that can't be undone, such as a delete. */
export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Delete',
}: Props) {
  return (
    <Modal
      isOpen={isOpen}
      placement="center"
      onClose={onClose}
      classNames={{
        closeButton: '!m-0 top-5 right-5 bg-gray-200 text-black-800 rounded-lg *:size-4',
      }}
    >
      <ModalContent className="p-6 space-y-6 rounded-[40px] max-w-[380px]">
        {(close) => (
          <>
            <ModalHeader className="p-0">
              <span className="mx-auto size-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                <BsExclamationTriangleFill size={28} />
              </span>
            </ModalHeader>
            <ModalBody className="space-y-2 p-0 text-center">
              <h1 className="font-medium text-xl text-black-800">{title}</h1>
              {description && <p className="text-sm text-gray-600">{description}</p>}
            </ModalBody>
            <ModalFooter className="p-0 flex gap-4">
              <Button onClick={close} className="!bg-gray-100 !text-black-800">
                Cancel
              </Button>
              <Button
                className="!bg-red-600"
                onClick={() => {
                  onConfirm();
                  close();
                }}
              >
                {confirmLabel}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
