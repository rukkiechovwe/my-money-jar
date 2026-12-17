import React from "react";

type Props = { children: React.ReactNode };

export default function BottomButton({ children }: Props) {
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-white shadow-[0px_-20px_56px_0px_#514F6E1A] p-6">
      <div className="max-w-xl mx-auto flex gap-4">{children}</div>
    </div>
  );
}
