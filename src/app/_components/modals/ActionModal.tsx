import React from 'react';

import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from '@nextui-org/react';
import Button from '../button';
import { BsExclamationTriangleFill } from 'react-icons/bs';

import { ReactNode } from 'react';

type Props = {
  /** Optional icon to show instead of the default warning sign. */
  icon?: ReactNode;
  title: string;
  text?: string;
  isOpen: boolean;
  onClose: () => void;
  showCloseButton?: boolean;
  children?: React.ReactNode;
};

export default function ActionModal({
  icon,
  title,
  text,
  isOpen,
  onClose,
  showCloseButton = true,
  children,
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
      <ModalContent className="p-6 space-y-6 rounded-[40px] max-w-[342px]">
        {(onClose) => (
          <>
            <ModalHeader className="p-0">
              {icon ?? (<span className="mx-auto size-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center"><BsExclamationTriangleFill size={28} /></span>)}
            </ModalHeader>
            <ModalBody className="space-y-6 p-0">
              <div className="space-y-2">
                <h1 className="font-medium text-xl text-black-800 text-center">
                  {title}
                </h1>

                {text && <p className="text-base text-gray-300 text-center">{text}</p>}
              </div>
            </ModalBody>
            <ModalFooter className="p-0 flex gap-4">
              {children}
              {showCloseButton && <Button onClick={onClose}>No</Button>}
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
