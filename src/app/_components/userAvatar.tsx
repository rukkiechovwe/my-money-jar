import cn from 'classnames';

type Props = {
  firstName?: string;
  lastName?: string;
  photoUrl?: string | null;
  className?: string;
};

/** Profile photo when there is one, otherwise the user's initials. */
export default function UserAvatar({ firstName, lastName, photoUrl, className }: Props) {
  const initials =
    `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase() || 'U';

  if (photoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photoUrl}
        alt=""
        className={cn('size-10 rounded-xl object-cover shrink-0', className)}
      />
    );
  }

  return (
    <span
      aria-hidden
      className={cn(
        'size-10 rounded-xl bg-primary-600 text-white font-bold flex items-center justify-center shrink-0',
        className,
      )}
    >
      {initials}
    </span>
  );
}
