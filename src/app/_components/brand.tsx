import cn from 'classnames';
import { BsWallet2 } from 'react-icons/bs';

export const APP_NAME = 'Expense tracker';

type Props = { className?: string; inverted?: boolean };

/** App mark and name, used in the sidebar and on the auth screens. */
export default function Brand({ className, inverted }: Props) {
  return (
    <span className={cn('inline-flex items-center gap-2 font-bold text-lg', className)}>
      <span
        className={cn(
          'size-9 rounded-xl flex items-center justify-center',
          inverted ? 'bg-white text-primary-600' : 'bg-primary-600 text-white',
        )}
        aria-hidden
      >
        <BsWallet2 size={18} />
      </span>
      <span className={inverted ? 'text-white' : 'text-black-900'}>{APP_NAME}</span>
    </span>
  );
}
