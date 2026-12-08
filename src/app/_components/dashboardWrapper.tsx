import React, { ReactNode } from 'react';
import BottomNavigation from './nav/bottomNavigation';

type Props = { children: ReactNode };

/** Page shell for top-level tabs: leaves room for the phone bottom nav. */
export default function DashboardWrapper({ children }: Props) {
  return (
    <div className="pb-[100px] lg:pb-10">
      {children}
      <BottomNavigation />
    </div>
  );
}
