import { CircularProgress } from '@nextui-org/react';
import cn from 'classnames';
import { ReactNode } from 'react';

type Props = {
  buttonType?: 'icon' | 'form';
  className?: string;
  loading?: boolean;
  disabled?: boolean;
  children?: ReactNode;
  buttonTitle?: string;
  buttonIcon?: ReactNode;
  onClick?: () => void;
  [key: string]: any;
};

export default function Button({
  className,
  loading,
  disabled,
  children,
  buttonType,
  buttonTitle,
  buttonIcon,
  onClick,
  ...rest
}: Props) {
  return buttonType === 'icon' ? (
    <button
      className={cn(
        'text-primary-800 p-2 bg-primary-100 hover:bg-primary-200 border border-primary-200 w-fit rounded-xl font-medium text-xs flex gap-0.5 justify-center items-center transition-colors',
        className,
        disabled && 'opacity-50',
      )}
      disabled={disabled || loading}
      onClick={onClick}
      {...rest}
    >
      {buttonIcon} <span>{buttonTitle}</span>
    </button>
  ) : (
    <button
      className={cn(
        'text-white p-[14px] bg-primary-600 hover:bg-primary-700 w-full rounded-2xl font-medium text-base flex gap-2 justify-center items-center transition-colors',
        className,
        disabled && 'opacity-50',
      )}
      disabled={disabled || loading}
      onClick={onClick}
      {...rest}
    >
      {loading ? <CircularProgress color="default" size="sm" aria-label="Loading" /> : children}
    </button>
  );
}
