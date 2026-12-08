import React from 'react';

import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from '@nextui-org/react';
import Button from '../button';
import { ReactNode } from 'react';
import { BsCheckCircleFill } from 'react-icons/bs';
import cn from 'classnames';

type Props = {
  /** Optional icon to show instead of the default check mark. */
  icon?: ReactNode;
  title: string;
  text?: string;
  isOpen: boolean;
  onClose: () => void;
  children?: React.ReactNode;
  textCenter?: boolean;
};

export default function SuccessfulModal({
  icon,
  title,
  text,
  isOpen,
  onClose,
  children,
  textCenter = false,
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
              {icon ?? (<span className="mx-auto size-16 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center"><BsCheckCircleFill size={32} /></span>)}
            </ModalHeader>
            <ModalBody className="space-y-6 p-0">
              <h1 className="font-bold text-xl text-black-800 text-center">{title}</h1>

              {text && (
                <p className={cn('text-base text-gray-300', textCenter && 'text-center')}>
                  {text}
                </p>
              )}
            </ModalBody>
            <ModalFooter className="p-0">
              {children || (
                <Button
                  onClick={onClose}
                  className="!bg-primary-100 !text-primary-900"
                >
                  Close
                </Button>
              )}
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}

type SuccessModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export const SuccessModal = ({ isOpen, onClose }: SuccessModalProps) => {
  return (
    <Modal
      isOpen={isOpen}
      placement="center"
      onClose={onClose}
      classNames={{
        closeButton: 'hidden',
      }}
    >
      <ModalContent className="p-6 rounded-[40px] max-w-[152px]">
        {(onClose) => (
          <>
            <ModalHeader className="p-0">
              <span className="mx-auto size-16 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center"><BsCheckCircleFill size={32} /></span>
            </ModalHeader>
            <ModalBody className="p-0">
              <p>Success 🎉</p>
            </ModalBody>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};
