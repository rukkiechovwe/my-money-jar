import { ReactNode } from 'react';
import { CircularProgress } from '@nextui-org/react';
import { BsInbox } from 'react-icons/bs';

type Props = {
  /** Icon shown in the purple circle. Defaults to an inbox. */
  icon?: ReactNode;
  title: string;
  description?: string;
  buttonText?: string;
  onClick?: () => void;
  buttonIcon?: ReactNode;
  isLoading?: boolean;
};

const IconCircle = ({ icon }: { icon?: ReactNode }) => (
  <span className="size-16 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-2xl">
    {icon ?? <BsInbox />}
  </span>
);

export default function EmptyState({ icon, title, description }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[220px] gap-4 py-6">
      <IconCircle icon={icon} />
      <div className="space-y-2 text-center">
        <p className="font-medium text-gray-600">{title}</p>
        {description && (
          <p className="text-sm text-gray-400 max-w-[240px] mx-auto">{description}</p>
        )}
      </div>
    </div>
  );
}

export const EmptyStateDarkBg = ({
  icon,
  title,
  description,
  buttonText,
  onClick,
  buttonIcon,
  isLoading,
}: Props) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[200px] gap-3 bg-gray-100 rounded-3xl border border-gray-200 p-6">
      <IconCircle icon={icon} />
      <div className="space-y-2 text-center">
        <p className="font-medium text-black-800 max-w-[260px]">{title}</p>
        {description && <p className="text-sm text-gray-400">{description}</p>}
        {buttonText && (
          <button
            onClick={onClick}
            className="mx-auto px-3 py-1.5 bg-primary-600 hover:bg-primary-700 rounded-xl flex items-center gap-2 text-white text-xs font-medium"
          >
            {isLoading ? (
              <CircularProgress size="sm" aria-label="Loading" />
            ) : (
              <>
                {buttonIcon}
                {buttonText}
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};
