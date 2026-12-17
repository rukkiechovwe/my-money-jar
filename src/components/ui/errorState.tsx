import cn from 'classnames';
import { BsExclamationCircle, BsWifiOff } from 'react-icons/bs';
import { isConnectionError } from '@/lib/errors';

type Props = {
  /** What failed to load, e.g. "your expenses". */
  what: string;
  error: unknown;
  onRetry: () => void;
  isRetrying?: boolean;
  className?: string;
};

/**
 * Shown in place of a section whose data could not be loaded, so a failure never
 * looks like ₦0 or an empty list. The rest of the page keeps working.
 */
export default function ErrorState({ what, error, onRetry, isRetrying, className }: Props) {
  const offline = isConnectionError(error) || (typeof navigator !== 'undefined' && !navigator.onLine);
  return (
    <div
      role="alert"
      className={cn('flex flex-col items-center justify-center gap-3 py-6 text-center', className)}
    >
      <span
        className="size-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center text-xl"
        aria-hidden
      >
        {offline ? <BsWifiOff /> : <BsExclamationCircle />}
      </span>
      <div className="space-y-1">
        <p className="font-medium text-black-800">We couldn&apos;t load {what}</p>
        <p className="text-sm text-gray-500 max-w-[280px] mx-auto">
          {offline
            ? 'Check your connection and try again.'
            : 'Something went wrong on our side. Please try again in a moment.'}
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        disabled={isRetrying}
        className="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium disabled:opacity-60"
      >
        {isRetrying ? 'Trying again…' : 'Try again'}
      </button>
    </div>
  );
}
