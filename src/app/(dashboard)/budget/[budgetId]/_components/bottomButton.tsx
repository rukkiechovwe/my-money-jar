import React from 'react';

type Props = { children: React.ReactNode };

/** Sticky action bar for phones and tablets. Desktop shows the action in the page header. */
export default function BottomButton({ children }: Props) {
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-white shadow-[0px_-20px_56px_0px_#514F6E1A] p-6">
      <div className="max-w-xl mx-auto flex gap-4">{children}</div>
    </div>
  );
}
