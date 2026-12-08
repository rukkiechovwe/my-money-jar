'use client';
import InnerPageHeader from '@/app/_components/Header/innerPageHeader';
import Input from '@/app/_components/input';
import UserAvatar from '@/app/_components/userAvatar';
import { useAuthStore } from '@/app/store/useAuthStore';

const Page = () => {
  const { userData } = useAuthStore();
  const profile = userData?.profile;

  return (
    <div className="relative max-w-xl">
      <InnerPageHeader isHeaderDark link="/settings" title="Personal Information" />

      <div className="space-y-4 p-6">
        <div className="bg-gray-100 border border-gray-200 px-6 py-10 rounded-[20px]">
          <UserAvatar
            firstName={profile?.firstName}
            lastName={profile?.lastName}
            className="size-[110px] rounded-[28px] text-3xl mx-auto"
          />
        </div>
        <Input label="Name" inputName="name" type="text" placeholder="" value={profile?.name ?? ''} readOnly />
        <Input
          label="Email address"
          inputName="emailAddress"
          type="email"
          placeholder=""
          value={profile?.email ?? ''}
          readOnly
        />
      </div>
    </div>
  );
};

export default Page;
