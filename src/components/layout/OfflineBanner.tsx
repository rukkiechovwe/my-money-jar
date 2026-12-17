'use client';

import { useSyncExternalStore } from 'react';
import { BsWifiOff } from 'react-icons/bs';

const subscribe = (onChange: () => void) => {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
};

/**
 * A bar across the top while the device has no connection. Data already on screen
 * stays; React Query refreshes it on its own when the connection comes back.
 */
export default function OfflineBanner() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true, // server render: assume online
  );
  if (online) return null;
  return (
    <div
      role="status"
      className="sticky top-0 z-50 flex items-center justify-center gap-2 bg-amber-50 border-b border-amber-200 text-amber-900 text-sm px-4 py-2 text-center"
    >
      <BsWifiOff aria-hidden className="shrink-0" />
      You&apos;re offline. Showing the last data loaded; it will refresh when you&apos;re back online.
    </div>
  );
}
