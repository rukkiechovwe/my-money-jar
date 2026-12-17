import { CircularProgress } from '@nextui-org/react';

/** Shown for the moment a form's code is loading, the first time it is opened. */
export default function DrawerLoading() {
  return (
    <div className="fixed inset-0 z-[40] bg-[#1c1c1c73] flex items-center justify-center">
      <CircularProgress aria-label="Loading form" color="primary" size="lg" />
    </div>
  );
}
