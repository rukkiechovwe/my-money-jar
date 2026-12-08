import { BsRocketTakeoff } from 'react-icons/bs';
import InnerPageHeader from '@/app/_components/Header/innerPageHeader';
import React from 'react';
const Page = () => {
  return (
    <div className="">
      <InnerPageHeader isHeaderDark link="/settings" title="Reports" />
      <div className="space-y-6 p-6">
        <p className="text-center text-gray-600">
          Export your transactions and use them in spreadsheets
        </p>

        <div className="space-y-4">
          <span className="mx-auto size-24 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center"><BsRocketTakeoff size={40} /></span>
          <p className="text-center">Coming soon 🚀</p>
        </div>
      </div>
    </div>
  );
};

export default Page;
